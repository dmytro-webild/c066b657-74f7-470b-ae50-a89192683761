import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Music,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useMusicPlayer } from "@/context/musicPlayerState";
import { ARTIST } from "@/data/music";

const postYouTubeCommand = (
  iframe: HTMLIFrameElement | null,
  func: string,
) => {
  if (!iframe?.contentWindow) return;
  iframe.contentWindow.postMessage(
    JSON.stringify({ event: "command", func, args: [] }),
    "*",
  );
};

export default function MusicPlayerDock() {
  const reduce = useReducedMotion();
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const {
    currentTrack,
    currentIndex,
    tracks,
    isPlaying,
    isOpen,
    isMinimized,
    isMuted,
    playerMode,
    playTrack,
    togglePlay,
    next,
    prev,
    toggleMute,
    setPlayerMode,
    closePlayer,
    toggleMinimized,
  } = useMusicPlayer();

  const isYouTube = playerMode === "youtube";

  useEffect(() => {
    if (!isOpen || !isYouTube) return;
    postYouTubeCommand(iframeRef.current, isPlaying ? "playVideo" : "pauseVideo");
  }, [isPlaying, isOpen, isYouTube]);

  useEffect(() => {
    if (!isOpen || !isYouTube) return;
    postYouTubeCommand(iframeRef.current, isMuted ? "mute" : "unMute");
  }, [isMuted, isOpen, isYouTube]);

  const handleYouTubeLoad = () => {
    if (!isOpen || !isYouTube) return;
    postYouTubeCommand(iframeRef.current, isMuted ? "mute" : "unMute");
    postYouTubeCommand(iframeRef.current, isPlaying ? "playVideo" : "pauseVideo");
  };

  const ytSrc = `https://www.youtube-nocookie.com/embed/${currentTrack.youtubeId}?autoplay=1&enablejsapi=1&rel=0&modestbranding=1&playsinline=1`;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[70] flex justify-end p-4 sm:p-5">
      <AnimatePresence mode="wait">
        {!isOpen ? (
          <motion.button
            key="launcher"
            type="button"
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: 12 }}
            transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            onClick={() => playTrack(currentIndex)}
            aria-label={`Play ${currentTrack.title} by ${ARTIST.name}`}
            className="pointer-events-auto group flex items-center gap-3 rounded-full border border-border bg-[color-mix(in_srgb,var(--card)_88%,transparent)] py-2 pl-2 pr-4 text-foreground shadow-[0_12px_40px_-8px_rgba(0,0,0,0.75)] backdrop-blur-xl transition-transform duration-300 hover:-translate-y-0.5"
          >
            <span className="relative flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[inset_0_2px_4px_0_rgb(255_255_255_/_0.3)]">
              <Play className="ml-0.5 size-4 fill-current" aria-hidden="true" />
            </span>
            <span className="flex min-w-0 flex-col items-start text-left">
              <span className="text-[0.65rem] font-semibold uppercase tracking-[0.08em] text-accent">
                Play Music
              </span>
              <span className="max-w-[10rem] truncate text-[length:var(--text-small)] font-semibold leading-tight">
                {currentTrack.title}
              </span>
            </span>
          </motion.button>
        ) : (
          <motion.aside
            key="dock"
            aria-label="Music Player"
            initial={reduce ? false : { opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? undefined : { opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
            className="pointer-events-auto w-full max-w-[23rem] overflow-hidden rounded-[var(--radius-card)] border border-border bg-[color-mix(in_srgb,var(--card)_92%,transparent)] text-foreground shadow-[0_24px_60px_-16px_rgba(0,0,0,0.85)] backdrop-blur-2xl"
          >
            <div className="flex items-center justify-between gap-2 border-b border-border px-3.5 py-2.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="relative flex size-2 shrink-0">
                  {isYouTube && isPlaying && !reduce && (
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-75" />
                  )}
                  <span className="relative inline-flex size-2 rounded-full bg-accent" />
                </span>
                <div className="flex min-w-0 flex-col">
                  <p className="truncate text-[length:var(--text-small)] font-semibold leading-tight">
                    {isYouTube ? currentTrack.title : ARTIST.name}
                  </p>
                  <p className="truncate text-[length:var(--text-label)] text-muted-foreground">
                    {isYouTube
                      ? `${ARTIST.name} · ${currentTrack.mood}`
                      : "Spotify Artist Player"}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={toggleMinimized}
                  aria-label={isMinimized ? "Expand player" : "Minimize player"}
                  className="flex size-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                >
                  {isMinimized ? (
                    <ChevronUp className="size-4" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="size-4" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={closePlayer}
                  aria-label="Close music player"
                  className="flex size-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {!isMinimized && (
              <div className="space-y-3 p-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex rounded-full border border-border bg-background/70 p-0.5 text-[length:var(--text-label)]">
                    <button
                      type="button"
                      onClick={() => setPlayerMode("youtube")}
                      className={`rounded-full px-3 py-1 font-semibold transition-colors ${
                        playerMode === "youtube"
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      Official Video
                    </button>
                    <button
                      type="button"
                      onClick={() => setPlayerMode("spotify")}
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-semibold transition-colors ${
                        playerMode === "spotify"
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <Music className="size-3" aria-hidden="true" />
                      Spotify
                    </button>
                  </div>
                  <a
                    href={currentTrack.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[length:var(--text-label)] font-medium text-muted-foreground transition-colors hover:text-foreground"
                  >
                    YouTube
                    <ExternalLink className="size-3" aria-hidden="true" />
                  </a>
                </div>

                {playerMode === "youtube" ? (
                  <div className="relative aspect-video w-full overflow-hidden rounded-[calc(var(--radius-image)*0.75)] border border-border bg-deep">
                    <iframe
                      ref={iframeRef}
                      key={currentTrack.youtubeId}
                      src={ytSrc}
                      onLoad={handleYouTubeLoad}
                      title={`${currentTrack.title} — ${ARTIST.name}`}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="size-full border-0"
                    />
                  </div>
                ) : (
                  <div className="relative h-[152px] w-full overflow-hidden rounded-[calc(var(--radius-image)*0.75)] border border-border bg-deep">
                    <iframe
                      src={ARTIST.spotifyEmbedUrl}
                      title={`${ARTIST.name} on Spotify`}
                      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                      loading="lazy"
                      className="size-full border-0"
                    />
                  </div>
                )}

                <div className="flex max-h-28 flex-col gap-1 overflow-y-auto pr-0.5">
                  {tracks.map((track, idx) => {
                    const active = idx === currentIndex && playerMode === "youtube";
                    return (
                      <button
                        key={track.id}
                        type="button"
                        onClick={() => playTrack(idx)}
                        className={`flex items-center justify-between gap-2 rounded-[0.65rem] px-2.5 py-1.5 text-left transition-colors ${
                          active
                            ? "bg-[color-mix(in_srgb,var(--primary)_18%,var(--card))] text-foreground"
                            : "text-muted-foreground hover:bg-secondary/70 hover:text-foreground"
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <span className="w-5 shrink-0 text-[length:var(--text-label)] tabular-nums opacity-70">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <span className="truncate text-[length:var(--text-small)] font-medium">
                            {track.title}
                          </span>
                        </span>
                        {active && isPlaying ? (
                          <Pause className="size-3.5 shrink-0 text-accent" aria-hidden="true" />
                        ) : (
                          <Play className="size-3.5 shrink-0 opacity-60" aria-hidden="true" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {isYouTube ? (
              <div className="flex items-center justify-between border-t border-border bg-background/50 px-3.5 py-2.5">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={prev}
                    aria-label="Previous track"
                    className="flex size-8 items-center justify-center rounded-full text-foreground transition-colors hover:bg-secondary"
                  >
                    <SkipBack className="size-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={togglePlay}
                    aria-label={isPlaying ? "Pause track" : "Play track"}
                    className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[inset_0_2px_4px_0_rgb(255_255_255_/_0.3)] transition-transform active:scale-95"
                  >
                    {isPlaying ? (
                      <Pause className="size-4 fill-current" aria-hidden="true" />
                    ) : (
                      <Play className="ml-0.5 size-4 fill-current" aria-hidden="true" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={next}
                    aria-label="Next track"
                    className="flex size-8 items-center justify-center rounded-full text-foreground transition-colors hover:bg-secondary"
                  >
                    <SkipForward className="size-4" aria-hidden="true" />
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[length:var(--text-label)] tabular-nums text-muted-foreground">
                    {String(currentIndex + 1).padStart(2, "0")}/
                    {String(tracks.length).padStart(2, "0")}
                  </span>
                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={isMuted ? "Unmute" : "Mute"}
                    className="flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                  >
                    {isMuted ? (
                      <VolumeX className="size-4" aria-hidden="true" />
                    ) : (
                      <Volume2 className="size-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2 border-t border-border bg-background/50 px-3.5 py-2.5">
                <p className="text-[length:var(--text-label)] text-muted-foreground">
                  {isMinimized
                    ? "Expand to use Spotify controls."
                    : "Use the Spotify controls above to play or mute."}
                </p>
                <button
                  type="button"
                  onClick={() => setPlayerMode("youtube")}
                  className="shrink-0 rounded-full border border-border px-2.5 py-1 text-[length:var(--text-label)] font-semibold text-foreground transition-colors hover:bg-secondary"
                >
                  Video mode
                </button>
              </div>
            )}
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
}
