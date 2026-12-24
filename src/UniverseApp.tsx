import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, List, Music, Pause, Play, Volume2, VolumeX, X } from "lucide-react";
import { universeAudioSrc, universeShops, type UniverseShop } from "./data/universeShops";
import { navigateTo } from "./navigation";
import "./universe.css";

export default function UniverseApp() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceConnectedRef = useRef(false);
  const actorRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const shadowRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [needsInteraction, setNeedsInteraction] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showRoster, setShowRoster] = useState(false);

  const selectedIndex = selectedId ? universeShops.findIndex((shop) => shop.id === selectedId) : -1;
  const selectedShop: UniverseShop | null = selectedIndex >= 0 ? universeShops[selectedIndex] : null;

  const ensureAudioAnalyser = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!audioCtxRef.current) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      audioCtxRef.current = new AudioCtx();
    }
    if (audioCtxRef.current.state === "suspended") {
      void audioCtxRef.current.resume();
    }
    if (!sourceConnectedRef.current && audioCtxRef.current) {
      try {
        const source = audioCtxRef.current.createMediaElementSource(audio);
        const analyser = audioCtxRef.current.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.72;
        source.connect(analyser);
        analyser.connect(audioCtxRef.current.destination);
        analyserRef.current = analyser;
        sourceConnectedRef.current = true;
      } catch {
        // Ignore if already connected
      }
    }
  }, []);

  const startPlayback = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;
    try {
      ensureAudioAnalyser();
      await audio.play();
      setIsPlaying(true);
      setNeedsInteraction(false);
    } catch {
      setIsPlaying(false);
      setNeedsInteraction(true);
    }
  }, [ensureAudioAnalyser]);

  const togglePlay = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      await startPlayback();
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  }, [startPlayback]);

  const toggleMute = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = !audio.muted;
    setIsMuted(audio.muted);
  }, []);

  // Attempt autoplay immediately on mount
  useEffect(() => {
    void startPlayback();
    return () => {
      const audio = audioRef.current;
      if (audio) {
        audio.pause();
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
        void audioCtxRef.current.close().catch(() => {});
      }
    };
  }, [startPlayback]);

  // Unlock autoplay on the very first tap anywhere if browser blocked initial play
  useEffect(() => {
    if (!needsInteraction) return;
    const unlock = () => {
      void startPlayback();
    };
    window.addEventListener("pointerdown", unlock, { once: true });
    return () => window.removeEventListener("pointerdown", unlock);
  }, [needsInteraction, startPlayback]);

  // 60fps real-time beat-reactive Q-弹 squash-and-stretch animation loop
  useEffect(() => {
    let rafId = 0;
    let freqData: Uint8Array<ArrayBuffer> | null = null;
    let smoothedBass = 0;
    let avgBass = 0.25;
    let beatImpulse = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const audio = audioRef.current;
      const analyser = analyserRef.current;
      const audioActive = Boolean(audio && !audio.paused && !audio.ended);

      let energy = 0;
      if (audioActive && analyser) {
        if (!freqData || freqData.length !== analyser.frequencyBinCount) {
          freqData = new Uint8Array(analyser.frequencyBinCount);
        }
        analyser.getByteFrequencyData(freqData);
        // Low-frequency kick/bass band (~50Hz - 240Hz)
        let bassSum = 0;
        for (let i = 1; i <= 8; i += 1) {
          bassSum += freqData[i] ?? 0;
        }
        const bass = bassSum / (8 * 255);
        avgBass = avgBass * 0.94 + bass * 0.06;
        const delta = Math.max(0, bass - avgBass * 1.04);
        smoothedBass = smoothedBass * 0.62 + bass * 0.38;
        beatImpulse = Math.max(beatImpulse * 0.84, Math.min(1, delta * 4.2 + Math.max(0, bass - 0.52) * 1.6));
        energy = Math.min(1, smoothedBass * 0.65 + beatImpulse * 0.75);
      } else {
        // Fallback ~128 BPM lively rhythmic bounce when paused or waiting for autoplay tap
        const bpm = 128;
        const beatPhase = (((now - startTime) / 1000) * (bpm / 60)) % 1;
        const hit = Math.pow(Math.max(0, 1 - beatPhase * 2.4), 2);
        energy = audioActive ? hit * 0.8 : hit * 0.42;
      }

      const t = (now - startTime) / 1000;

      for (const shop of universeShops) {
        const wrap = actorRefs.current[shop.id];
        if (!wrap) continue;

        // Combine global bass beat with a subtle rhythmic bounce wave
        const wave = Math.sin(t * Math.PI * 4.26 + shop.phase);
        const pulse = Math.max(0, Math.min(1.15, energy * 0.92 + Math.max(0, wave) * (audioActive ? 0.28 : 0.18)));

        // Iconic Q-弹 squash & stretch: squish wide on beat, stretch tall on rebound
        const isMother = Boolean(shop.isMother);
        const squashAmp = isMother ? 0.24 : 0.28;
        const stretchCycle = Math.cos(t * Math.PI * 4.26 + shop.phase);

        const sx = 1 + pulse * squashAmp - Math.max(0, -stretchCycle) * (audioActive ? 0.08 : 0.04);
        const sy = 1 - pulse * (squashAmp * 0.95) + Math.max(0, -stretchCycle) * (audioActive ? 0.12 : 0.06);
        const ty = -Math.max(0, -stretchCycle) * (isMother ? 10 : 7) * (audioActive ? 0.7 + energy * 0.8 : 0.5);

        const baseScale = window.innerWidth <= 760 ? 1 : shop.scale;
        wrap.style.setProperty("--sx", (sx * baseScale).toFixed(3));
        wrap.style.setProperty("--sy", (sy * baseScale).toFixed(3));
        wrap.style.setProperty("--ty", `${ty.toFixed(1)}px`);

        const shadow = shadowRefs.current[shop.id];
        if (shadow) {
          shadow.style.setProperty("--shadow-x", (sx * baseScale).toFixed(3));
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  function stepSelected(delta: number) {
    if (!universeShops.length) return;
    const current = selectedIndex >= 0 ? selectedIndex : 0;
    const next = (current + delta + universeShops.length) % universeShops.length;
    setSelectedId(universeShops[next].id);
  }

  return (
    <main className="universePage" onClick={() => setSelectedId(null)}>
      <audio ref={audioRef} src={universeAudioSrc} loop preload="auto" playsInline />

      <div className="universeClouds" aria-hidden="true">
        <div className="cloud c1" />
        <div className="cloud c2" />
        <div className="cloud c3" />
        <div className="cloud c4" />
      </div>

      <div className="meadowBackHill" aria-hidden="true" />
      <div className="meadowFrontHill" aria-hidden="true" />

      <header className="universeTopbar" onClick={(event) => event.stopPropagation()}>
        <div className="universeTopLeft">
          <button type="button" className="universeGlassBtn" onClick={() => navigateTo("/")}>
            <ArrowLeft size={15} />
            返回食单
          </button>
          <div className="universeTitlePill">
            <span>粤翠轩宇宙</span>
            <small>16 家图鉴</small>
          </div>
        </div>

        <div className="universeTopRight">
          <button
            type="button"
            className={isPlaying ? "universeGlassBtn playing" : "universeGlassBtn"}
            onClick={() => void togglePlay()}
          >
            {isPlaying ? <Pause size={14} /> : <Play size={14} />}
            <span>邦友的酒</span>
          </button>
          <button type="button" className="universeGlassBtn" onClick={toggleMute} aria-label={isMuted ? "取消静音" : "静音"}>
            {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
          </button>
          <button
            type="button"
            className="universeGlassBtn"
            onClick={() => setShowRoster((current) => !current)}
          >
            <List size={15} />
            清单
          </button>
        </div>
      </header>

      {needsInteraction ? (
        <button
          type="button"
          className="universeAudioBanner"
          onClick={(event) => {
            event.stopPropagation();
            void startPlayback();
          }}
        >
          <Music size={15} />
          点击开启《邦友的酒》音乐与节拍踩点
        </button>
      ) : null}

      <section className="universeStage" aria-label="粤翠轩宇宙草坪舞台">
        {universeShops.map((shop) => {
          const isSelected = shop.id === selectedId;
          return (
            <button
              key={shop.id}
              type="button"
              data-idx={shop.index}
              className={`shopActor${shop.isMother ? " mother" : ""}${isSelected ? " selected" : ""}`}
              style={{
                left: `${shop.x}%`,
                top: `${shop.y}%`,
                zIndex: isSelected ? 40 : shop.zIndex,
              }}
              aria-label={shop.name}
              title={shop.name}
              onClick={(event) => {
                event.stopPropagation();
                setSelectedId(shop.id);
                if (needsInteraction) {
                  void startPlayback();
                }
              }}
            >
              <div
                className="shopShadow"
                ref={(el) => {
                  shadowRefs.current[shop.id] = el;
                }}
              />
              <div
                className="shopBounceWrap"
                ref={(el) => {
                  actorRefs.current[shop.id] = el;
                }}
              >
                {shop.isMother ? <span className="motherCrownTag">母体 · 粤翠轩</span> : null}
                <div className="shopAvatarFrame">
                  <img src={shop.icon} alt={shop.name} draggable={false} />
                </div>
              </div>
            </button>
          );
        })}
      </section>

      {showRoster ? (
        <aside className="rosterDrawer" onClick={(event) => event.stopPropagation()} aria-label="店铺清单">
          <div className="rosterHeader">
            <span>全部 16 家店铺</span>
            <button type="button" className="universeGlassBtn" style={{ minHeight: 28, padding: "0 8px" }} onClick={() => setShowRoster(false)}>
              <X size={14} />
            </button>
          </div>
          <div className="rosterList">
            {universeShops.map((shop) => (
              <button
                key={shop.id}
                type="button"
                className={shop.id === selectedId ? "rosterItem active" : "rosterItem"}
                onClick={() => {
                  setSelectedId(shop.id);
                  setShowRoster(false);
                }}
              >
                <img src={shop.icon} alt="" />
                <span>
                  {String(shop.index).padStart(2, "0")}. {shop.name}
                </span>
              </button>
            ))}
          </div>
        </aside>
      ) : null}

      {selectedShop ? (
        <article className="shopDetailCard" onClick={(event) => event.stopPropagation()} aria-live="polite">
          <div className="shopDetailThumb">
            <img src={selectedShop.icon} alt={selectedShop.name} />
          </div>
          <div className="shopDetailBody">
            <span className={selectedShop.isMother ? "shopDetailBadge mother" : "shopDetailBadge"}>
              {selectedShop.isMother ? "母体 · #01" : selectedShop.role}
            </span>
            <h2>{selectedShop.name}</h2>
          </div>
          <div className="shopDetailNav">
            <button type="button" aria-label="上一家" onClick={() => stepSelected(-1)}>
              <ChevronLeft size={16} />
            </button>
            <button type="button" aria-label="下一家" onClick={() => stepSelected(1)}>
              <ChevronRight size={16} />
            </button>
            <button type="button" aria-label="关闭" onClick={() => setSelectedId(null)}>
              <X size={16} />
            </button>
          </div>
        </article>
      ) : (
        <div className="universeHint">点击草坪上任意店铺图标查看完整店名</div>
      )}
    </main>
  );
}
