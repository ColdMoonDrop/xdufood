import {
  xduWechatTextCanteenSourceSummary,
  xduWechatTextCanteenVendors,
} from "./xduWechatTextCanteens.generated";
import { communityPlatformStats, communityPlatformVendors } from "./communityPlatformMenus";
import { currentCanteenHiddenVendorIds, currentCanteenVendors } from "./currentCanteenUpdates";

const wechatTextVendors = xduWechatTextCanteenVendors
  .filter((vendor) => !currentCanteenHiddenVendorIds.includes(vendor.id))
  .map((vendor) => ({
    ...vendor,
    items: vendor.items.filter((item) => item.sourceMethod === "html-text" && item.reviewStatus === "pending"),
  }))
  .filter((vendor) => vendor.sourceMethod === "html-text" && vendor.items.length > 0);

export const foodCatalog = [
  ...wechatTextVendors,
  ...currentCanteenVendors,
  ...communityPlatformVendors,
];

export const officialCanteenAreas = xduWechatTextCanteenSourceSummary.map((source) => ({
  campus: source.campus,
  area: source.area,
  floor: source.floor,
  sourceUrl: source.sourceUrl,
  sourceTitle: source.sourceTitle,
  updatedAt: source.updatedAt,
  imageCount: source.imageCount,
}));

const reviewedVendorCount = currentCanteenVendors.length + communityPlatformStats.vendorCount;
const reviewedDishCount =
  currentCanteenVendors.reduce((sum, vendor) => sum + vendor.items.length, 0) + communityPlatformStats.dishCount;

export const officialCanteenStats = {
  sourceCount: xduWechatTextCanteenSourceSummary.length,
  reviewedVendorCount,
  reviewedDishCount,
  betaVendorCount: wechatTextVendors.length,
  betaDishCount: wechatTextVendors.reduce((sum, vendor) => sum + vendor.items.length, 0),
  currentVendorCount: currentCanteenVendors.length,
  currentDishCount: currentCanteenVendors.reduce((sum, vendor) => sum + vendor.items.length, 0),
  communityVendorCount: communityPlatformStats.vendorCount,
  communityDishCount: communityPlatformStats.dishCount,
};
