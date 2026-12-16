import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..", "..");
await loadDotEnv(path.join(repoRoot, ".env"));
const defaultOutputDir = path.join(repoRoot, "data", "nearby-poi");
const fetchedAt = new Date().toISOString();

const args = new Set(process.argv.slice(2));
const probeOnly = args.has("--probe");
const skipOsm = args.has("--skip-osm");
const outputDir = getArgValue("--output", defaultOutputDir);
const locationsPath = getArgValue("--locations", path.join(__dirname, "locations.json"));
const manualSeedsPath = getArgValue("--manual-seeds", path.join(__dirname, "manual-public-seeds.json"));

const keywords = ["餐饮", "小吃", "奶茶", "咖啡", "快餐", "烧烤", "面", "米饭"];
const ignoredPoiNames = new Set(["海棠餐厅", "丁香餐厅", "竹园餐厅", "西区餐厅", "东区餐厅", "西军电餐厅"]);
const amapKey = process.env.AMAP_WEB_SERVICE_KEY || process.env.GAODE_WEB_SERVICE_KEY || "";
const baiduAk = process.env.BAIDU_MAP_AK || process.env.BAIDU_LBS_AK || "";

const locations = await readJson(locationsPath);
const manualSeeds = await readJson(manualSeedsPath);
const report = {
  fetchedAt,
  probeOnly,
  outputDir,
  sources: [],
  notes: [],
};

const records = [];

records.push(...normalizeManualSeeds(manualSeeds));
if (!skipOsm) {
  records.push(...await queryOpenStreetMap(locations));
} else {
  report.sources.push({ name: "openstreetmap-overpass", status: "skipped", message: "Skipped via --skip-osm." });
}
records.push(...await queryAmap(locations, amapKey));
records.push(...await queryBaidu(locations, keywords, baiduAk));

const deduped = dedupe(records);
await mkdir(outputDir, { recursive: true });
await writeFile(path.join(outputDir, "nearby-poi-candidates.json"), JSON.stringify(deduped, null, 2), "utf8");
await writeFile(path.join(outputDir, "nearby-poi-candidates.csv"), toCsv(deduped), "utf8");
await writeFile(path.join(outputDir, "nearby-poi-report.json"), JSON.stringify(report, null, 2), "utf8");

console.log([
  `Nearby POI import finished at ${fetchedAt}`,
  `Candidates: ${deduped.length}`,
  `Output: ${path.relative(repoRoot, outputDir)}`,
  ...report.sources.map((source) => `${source.name}: ${source.status}${source.count === undefined ? "" : ` (${source.count})`}${source.message ? ` - ${source.message}` : ""}`),
].join("\n"));

function getArgValue(name, fallback) {
  const prefix = `${name}=`;
  const match = process.argv.slice(2).find((arg) => arg.startsWith(prefix));
  return match ? match.slice(prefix.length) : fallback;
}

async function readJson(file) {
  return JSON.parse(await readFile(file, "utf8"));
}

function normalizeManualSeeds(seeds) {
  report.sources.push({
    name: "manual-public-seeds",
    status: "ok",
    count: seeds.length,
    message: "Public student guides only; all records remain pending review.",
  });

  return seeds.map((seed, index) => ({
    id: stableId("manual", seed.area, seed.name, index),
    platform: "public-web",
    source: "公开学生资料",
    sourceMethod: "public-text",
    sourceUrl: seed.sourceUrl,
    sourceTitle: seed.sourceTitle,
    campus: "south",
    area: seed.area,
    name: seed.name,
    category: seed.category || "",
    address: "",
    telephone: "",
    floor: seed.floor || "",
    locationHint: seed.locationHint || seed.area,
    latitude: "",
    longitude: "",
    confidence: "low",
    reviewStatus: "pending",
    menuStatus: "missing",
    supportsDelivery: "unknown",
    fetchedAt,
    note: seed.note || "Needs student/admin review.",
  }));
}

async function queryOpenStreetMap(locations) {
  const results = [];
  let failures = 0;

  for (const location of locations) {
    const query = `[out:json][timeout:25];(` +
      `node(around:${location.radiusMeters},${location.latitude},${location.longitude})[amenity~"restaurant|fast_food|cafe"];` +
      `way(around:${location.radiusMeters},${location.latitude},${location.longitude})[amenity~"restaurant|fast_food|cafe"];` +
      `node(around:${location.radiusMeters},${location.latitude},${location.longitude})[shop~"convenience|bakery|beverages"];` +
      `way(around:${location.radiusMeters},${location.latitude},${location.longitude})[shop~"convenience|bakery|beverages"];` +
      `);out center tags 100;`;
    const body = new URLSearchParams({ data: query });

    try {
      const response = await fetch("https://overpass-api.de/api/interpreter", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": "xdu-food-oracle" },
        body,
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = await response.json();
      for (const element of payload.elements || []) {
        const tags = element.tags || {};
        if (!tags.name) continue;
        if (ignoredPoiNames.has(tags.name)) continue;
        results.push({
          id: stableId("osm", element.type, element.id),
          platform: "openstreetmap",
          source: "OpenStreetMap Overpass",
          sourceMethod: "poi-api",
          sourceUrl: `https://www.openstreetmap.org/${element.type}/${element.id}`,
          sourceTitle: "OpenStreetMap",
          campus: location.campus,
          area: location.area,
          name: tags.name,
          category: tags.amenity || tags.shop || "",
          address: "",
          telephone: tags.phone || tags["contact:phone"] || "",
          floor: "",
          locationHint: location.name,
          latitude: String(element.lat ?? element.center?.lat ?? ""),
          longitude: String(element.lon ?? element.center?.lon ?? ""),
          confidence: tags.name.includes("餐厅") ? "medium" : "low",
          reviewStatus: "pending",
          menuStatus: "missing",
          supportsDelivery: "unknown",
          fetchedAt,
          note: "OpenStreetMap has location-level POI only; menu and current tenant need review.",
        });
      }
    } catch (error) {
      failures += 1;
      report.notes.push(`OpenStreetMap failed for ${location.area}: ${error.message}`);
    }
  }

  report.sources.push({
    name: "openstreetmap-overpass",
    status: failures ? "partial" : "ok",
    count: results.length,
    message: failures ? `${failures} location queries failed` : "No API key required; coverage inside buildings is limited.",
  });

  return results;
}

async function queryAmap(locations, key) {
  if (!key) {
    report.sources.push({
      name: "amap-web-service",
      status: "skipped",
      message: "Set AMAP_WEB_SERVICE_KEY or GAODE_WEB_SERVICE_KEY to query 高德 POI.",
    });
    return [];
  }

  const results = [];
  const seenPoiIds = new Set();
  let requestCount = 0;

  for (const location of locations) {
    const [gcjLng, gcjLat] = location.gcj02Longitude && location.gcj02Latitude
      ? [Number(location.gcj02Longitude), Number(location.gcj02Latitude)]
      : wgs84ToGcj02(Number(location.longitude), Number(location.latitude));
    const locationParam = `${gcjLng.toFixed(6)},${gcjLat.toFixed(6)}`;

    for (let pageNum = 1; pageNum <= 10; pageNum += 1) {
      if (requestCount > 0) await sleep(350);
      requestCount += 1;

      const url = new URL("https://restapi.amap.com/v5/place/around");
      url.search = new URLSearchParams({
        key,
        location: locationParam,
        types: "050000",
        radius: String(location.radiusMeters),
        page_size: "25",
        page_num: String(pageNum),
        show_fields: "business",
        sortrule: "distance",
      });
      const payload = await fetchJson(url);
      if (payload.status !== "1") {
        report.sources.push({
          name: "amap-web-service",
          status: "error",
          count: results.length,
          message: `${payload.info || "unknown"} ${payload.infocode || ""}`.trim(),
        });
        return results;
      }

      const pois = payload.pois || [];
      for (const poi of pois) {
        if (!poi.name || ignoredPoiNames.has(poi.name)) continue;
        const dedupePoiKey = `${location.area}|${poi.id || poi.name}`;
        if (seenPoiIds.has(dedupePoiKey)) continue;
        seenPoiIds.add(dedupePoiKey);

        const [longitude = "", latitude = ""] = String(poi.location || "").split(",");
        const biz = poi.business || {};
        const openTime = flatten(biz.opentime_today || biz.opentime_week || "");
        const tag = Array.from(
          new Set(
            [biz.tag, biz.keytag, biz.rectag]
              .map(flatten)
              .filter(Boolean)
              .flatMap((text) => text.split(/[;,；，]+/))
              .map((s) => s.trim())
              .filter(Boolean),
          ),
        ).join(";");

        results.push({
          id: stableId("amap", poi.id || poi.name, location.area),
          amapId: poi.id || "",
          platform: "amap",
          source: "高德地图 Web 服务 v5 POI",
          sourceMethod: "poi-api",
          sourceUrl: "https://lbs.amap.com/api/webservice/guide/api-advanced/newpoisearch",
          sourceTitle: "高德地图 Web服务 API v5 周边搜索 POI",
          campus: location.campus,
          area: location.area,
          name: poi.name || "",
          category: poi.type || "",
          address: flatten(poi.address),
          telephone: flatten(biz.tel || poi.tel),
          openTime,
          rating: flatten(biz.rating),
          cost: flatten(biz.cost),
          tag,
          distanceMeters: flatten(poi.distance),
          floor: "",
          locationHint: location.name,
          latitude,
          longitude,
          confidence: "medium",
          reviewStatus: "pending",
          menuStatus: tag ? "partial-tags" : "missing",
          supportsDelivery: "unknown",
          fetchedAt,
          note: "AMap v5 GCJ-02 POI; verify menu and current status before production.",
        });
      }

      if (pois.length < 25) break;
    }
  }

  report.sources.push({
    name: "amap-web-service",
    status: "ok",
    count: results.length,
    message: `AMap v5 around search completed in ${requestCount} requests (GCJ-02).`,
  });
  return results;
}

async function queryBaidu(locations, keywords, ak) {
  if (!ak) {
    report.sources.push({
      name: "baidu-place-api",
      status: "skipped",
      message: "Set BAIDU_MAP_AK or BAIDU_LBS_AK to query 百度 Place API.",
    });
    return [];
  }

  const results = [];
  for (const location of locations) {
    for (const keyword of keywords) {
      const url = new URL("https://api.map.baidu.com/place/v2/search");
      url.search = new URLSearchParams({
        ak,
        query: keyword,
        tag: "美食",
        location: `${location.latitude},${location.longitude}`,
        radius: String(location.radiusMeters),
        output: "json",
        scope: "2",
        page_size: "20",
        page_num: "0",
      });
      const payload = await fetchJson(url);
      if (payload.status !== 0) {
        report.sources.push({ name: "baidu-place-api", status: "error", message: payload.message || `status ${payload.status}` });
        return results;
      }
      for (const poi of payload.results || []) {
        if (ignoredPoiNames.has(poi.name)) continue;
        results.push({
          id: stableId("baidu", poi.uid || poi.name, location.area),
          platform: "baidu",
          source: "百度地图 Place API",
          sourceMethod: "poi-api",
          sourceUrl: "https://api.map.baidu.com/lbsapi/cloud/webservice-placeapi.htm",
          sourceTitle: "百度地图 Place API",
          campus: location.campus,
          area: location.area,
          name: poi.name || "",
          category: poi.detail_info?.tag || "",
          address: poi.address || "",
          telephone: poi.telephone || "",
          floor: "",
          locationHint: location.name,
          latitude: String(poi.location?.lat || ""),
          longitude: String(poi.location?.lng || ""),
          confidence: "medium",
          reviewStatus: "pending",
          menuStatus: "missing",
          supportsDelivery: "unknown",
          fetchedAt,
          note: "Baidu coordinates are BD-09; convert before drawing maps. Menu still needs review.",
        });
      }
    }
  }

  report.sources.push({ name: "baidu-place-api", status: "ok", count: results.length });
  return results;
}

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`HTTP ${response.status} for ${url.hostname}`);
  return response.json();
}

function dedupe(records) {
  const byKey = new Map();
  for (const record of records.filter((entry) => entry.name)) {
    const key = [record.area, normalizeText(record.name)].join("|");
    const existing = byKey.get(key);
    if (!existing) {
      byKey.set(key, { ...record, duplicateCount: 1, duplicateSources: [record.platform] });
      continue;
    }
    existing.duplicateCount += 1;
    existing.duplicateSources = Array.from(new Set([...existing.duplicateSources, record.platform]));
    existing.sourceUrl = existing.sourceUrl || record.sourceUrl;
    existing.address = existing.address || record.address;
    existing.telephone = existing.telephone || record.telephone;
    existing.openTime = existing.openTime || record.openTime || "";
    existing.rating = existing.rating || record.rating || "";
    existing.cost = existing.cost || record.cost || "";
    existing.tag = existing.tag || record.tag || "";
    existing.distanceMeters = existing.distanceMeters || record.distanceMeters || "";
    existing.latitude = existing.latitude || record.latitude;
    existing.longitude = existing.longitude || record.longitude;
    existing.note = `${existing.note || ""}${existing.note ? " " : ""}Duplicate source: ${record.platform}.`.trim();
  }
  return [...byKey.values()].sort((a, b) => a.area.localeCompare(b.area, "zh-Hans-CN") || a.name.localeCompare(b.name, "zh-Hans-CN"));
}

function toCsv(records) {
  const headers = [
    "id",
    "area",
    "name",
    "platform",
    "category",
    "openTime",
    "rating",
    "cost",
    "tag",
    "distanceMeters",
    "floor",
    "locationHint",
    "address",
    "telephone",
    "latitude",
    "longitude",
    "confidence",
    "reviewStatus",
    "menuStatus",
    "supportsDelivery",
    "sourceUrl",
    "note",
  ];
  return [
    headers.join(","),
    ...records.map((record) => headers.map((header) => csvCell(record[header] ?? "")).join(",")),
  ].join("\n");
}

function csvCell(value) {
  const text = Array.isArray(value) ? value.join(";") : String(value);
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

function stableId(...parts) {
  return normalizeText(parts.filter(Boolean).join("-"))
    .replace(/[^\p{Script=Han}a-z0-9]+/giu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 96) || `poi-${Math.random().toString(36).slice(2, 10)}`;
}

function normalizeText(value) {
  return String(value)
    .normalize("NFKC")
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/[（）()·•.,，。:：;；/\\-]+/g, "");
}

function flatten(value) {
  return Array.isArray(value) ? value.filter(Boolean).join(";") : String(value || "");
}

async function loadDotEnv(filePath) {
  try {
    const raw = await readFile(filePath, "utf8");
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq <= 0) continue;
      const key = trimmed.slice(0, eq).trim();
      let val = trimmed.slice(eq + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (!(key in process.env)) {
        process.env[key] = val;
      }
    }
  } catch {
    // .env is optional
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function wgs84ToGcj02(lng, lat) {
  const a = 6378245.0;
  const ee = 0.00669342162296594323;
  const pi = Math.PI;
  const transformLat = (x, y) => {
    let ret = -100.0 + 2.0 * x + 3.0 * y + 0.2 * y * y + 0.1 * x * y + 0.2 * Math.sqrt(Math.abs(x));
    ret += ((20.0 * Math.sin(6.0 * x * pi) + 20.0 * Math.sin(2.0 * x * pi)) * 2.0) / 3.0;
    ret += ((20.0 * Math.sin(y * pi) + 40.0 * Math.sin((y / 3.0) * pi)) * 2.0) / 3.0;
    ret += ((160.0 * Math.sin((y / 12.0) * pi) + 320 * Math.sin((y * pi) / 30.0)) * 2.0) / 3.0;
    return ret;
  };
  const transformLng = (x, y) => {
    let ret = 300.0 + x + 2.0 * y + 0.1 * x * x + 0.1 * x * y + 0.1 * Math.sqrt(Math.abs(x));
    ret += ((20.0 * Math.sin(6.0 * x * pi) + 20.0 * Math.sin(2.0 * x * pi)) * 2.0) / 3.0;
    ret += ((20.0 * Math.sin(x * pi) + 40.0 * Math.sin((x / 3.0) * pi)) * 2.0) / 3.0;
    ret += ((150.0 * Math.sin((x / 12.0) * pi) + 300.0 * Math.sin((x / 30.0) * pi)) * 2.0) / 3.0;
    return ret;
  };
  let dLat = transformLat(lng - 105.0, lat - 35.0);
  let dLng = transformLng(lng - 105.0, lat - 35.0);
  const radLat = (lat / 180.0) * pi;
  let magic = Math.sin(radLat);
  magic = 1 - ee * magic * magic;
  const sqrtMagic = Math.sqrt(magic);
  dLat = (dLat * 180.0) / (((a * (1 - ee)) / (magic * sqrtMagic)) * pi);
  dLng = (dLng * 180.0) / ((a / sqrtMagic) * Math.cos(radLat) * pi);
  return [lng + dLng, lat + dLat];
}
