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

  const hasYouTube = Boolean(currentTrack.youtubeId);
  const isYouTube = playerMode === "youtube" && hasYouTube;
  const fallbackYouTubeIndex = tracks.findIndex((t) => Boolean(t.youtubeId));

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

  const ytSrc = currentTrack.youtubeId
    ? `https://www.youtube-nocookie.com/embed/${currentTrack.youtubeId}?autoplay=1&enablejsapi=1&rel=0&modestbranding=1&playsinline=1`
    : "";

  const spotifySrc = currentTrack.spotifyEmbedUrl ?? ARTIST.spotifyEmbedUrl;
  const externalHref = isYouTube
    ? (currentTrack.youtubeUrl ?? ARTIST.youtubeChannelUrl)
    : (currentTrack.spotifyUrl ?? ARTIST.spotifyArtistUrl);
  const externalLabel = isYouTube ? "YouTube" : "Spotify";
  const isArtistSpotifyEmbed =
    !isYouTube && spotifySrc === ARTIST.spotifyEmbedUrl;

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
            className="glass-pill pointer-events-auto group flex items-center gap-3 rounded-full py-2 pl-2 pr-4 text-foreground shadow-[0_14px_44px_-8px_rgba(0,4,24,0.85),0_0_24px_-10px_color-mix(in_srgb,var(--accent)_40%,transparent)] transition-transform duration-300 hover:-translate-y-0.5"
          >
            <span className="relative flex size-9 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(135deg,color-mix(in_srgb,var(--primary)_90%,var(--accent)),var(--flare-violet))] text-primary-foreground shadow-[inset_0_1.5px_2px_0_rgba(255,255,255,0.45),0_0_16px_-4px_var(--accent)]">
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
            className={`pointer-events-auto w-full max-w-[24rem] overflow-hidden !backdrop-blur-2xl ${
              isYouTube ? "kit-card text-foreground" : "spotify-glass-window text-[#eefbf3]"
            }`}
          >
            <div
              className={`flex items-center justify-between gap-2 border-b px-3.5 py-2.5 ${
                isYouTube ? "border-border" : "border-[#1ed760]/25"
              }`}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="relative flex size-2 shrink-0">
                  {isYouTube && isPlaying && !reduce && (
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-75" />
                  )}
                  <span
                    className={`relative inline-flex size-2 rounded-full ${
                      isYouTube
                        ? "bg-accent"
                        : "bg-[#1ed760] shadow-[0_0_8px_#1ed760]"
                    }`}
                  />
                </span>
                <div className="flex min-w-0 flex-col">
                  <p className="truncate text-[length:var(--text-small)] font-semibold leading-tight">
                    {currentTrack.title}
                  </p>
                  <p
                    className={`truncate text-[length:var(--text-label)] ${
                      isYouTube ? "text-muted-foreground" : "text-[#a9e8c0]"
                    }`}
                  >
                    {ARTIST.name} ·{" "}
                    {isYouTube
                      ? "YouTube Video"
                      : isArtistSpotifyEmbed
                        ? "Spotify"
                        : "Spotify Preview"}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={toggleMinimized}
                  aria-label={isMinimized ? "Expand player" : "Minimize player"}
                  className={`flex size-7 items-center justify-center rounded-full transition-colors ${
                    isYouTube
                      ? "text-muted-foreground hover:bg-secondary hover:text-foreground"
                      : "text-[#a9e8c0] hover:bg-[#1db954]/20 hover:text-white"
                  }`}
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
                  className={`flex size-7 items-center justify-center rounded-full transition-colors ${
                    isYouTube
                      ? "text-muted-foreground hover:bg-secondary hover:text-foreground"
                      : "text-[#a9e8c0] hover:bg-[#1db954]/20 hover:text-white"
                  }`}
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {!isMinimized && (
              <div className="space-y-3 p-3">
                <div className="flex items-center justify-between gap-2">
                  <div
                    className={`inline-flex rounded-full border p-0.5 text-[length:var(--text-label)] ${
                      isYouTube
                        ? "border-[var(--glass-border)] bg-white/[0.05]"
                        : "border-[#1ed760]/30 bg-[#082012]/55"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        if (hasYouTube) {
                          setPlayerMode("youtube");
                        } else if (fallbackYouTubeIndex >= 0) {
                          playTrack(fallbackYouTubeIndex);
                        }
                      }}
                      className={`rounded-full px-3 py-1 font-semibold transition-colors ${
                        isYouTube
                          ? "bg-[linear-gradient(135deg,color-mix(in_srgb,var(--primary)_90%,var(--accent)),var(--flare-violet))] text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.4)]"
                          : "text-[#a9e8c0] hover:text-white"
                      }`}
                    >
                      YouTube
                    </button>
                    <button
                      type="button"
                      onClick={() => setPlayerMode("spotify")}
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-semibold transition-colors ${
                        !isYouTube
                          ? "spotify-glass-tab-active"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <Music className="size-3" aria-hidden="true" />
                      Spotify
                    </button>
                  </div>
                  <div className="flex shrink-0 items-center gap-2.5">
                    <a
                      href={ARTIST.youtubeMusicUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-1 text-[length:var(--text-label)] font-medium transition-colors ${
                        isYouTube
                          ? "text-muted-foreground hover:text-foreground"
                          : "text-[#b6f2cc] hover:text-white"
                      }`}
                    >
                      YT Music
                      <ExternalLink className="size-3" aria-hidden="true" />
                    </a>
                    <a
                      href={externalHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-1 text-[length:var(--text-label)] font-medium transition-colors ${
                        isYouTube
                          ? "text-muted-foreground hover:text-foreground"
                          : "text-[#b6f2cc] hover:text-white"
                      }`}
                    >
                      {externalLabel}
                      <ExternalLink className="size-3" aria-hidden="true" />
                    </a>
                  </div>
                </div>

                {isYouTube ? (
                  <div className="relative aspect-video w-full overflow-hidden rounded-[calc(var(--radius-image)*0.75)] border border-[var(--glass-border)] bg-[color-mix(in_srgb,var(--deep)_72%,transparent)]">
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
                  <div className="space-y-2">
                    {isArtistSpotifyEmbed && (
                      <p className="px-0.5 text-[length:var(--text-label)] leading-snug text-[#b3ecc8]">
                        Top tracks from {ARTIST.name} on Spotify. Press play in the embed or open Spotify to listen.
                      </p>
                    )}
                    <div
                      className={`spotify-glass-frame relative w-full overflow-hidden rounded-[calc(var(--radius-image)*0.75)] ${
                        isArtistSpotifyEmbed ? "h-[232px]" : "h-[152px]"
                      }`}
                    >
                      <iframe
                        key={spotifySrc}
                        src={spotifySrc}
                        title={`${currentTrack.title} — ${ARTIST.name} on Spotify`}
                        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                        loading="lazy"
                        className="size-full border-0"
                      />
                    </div>
                  </div>
                )}

                <div className="flex max-h-32 flex-col gap-1 overflow-y-auto pr-0.5">
                  {tracks.map((track, idx) => {
                    const active = idx === currentIndex;
                    return (
                      <button
                        key={track.id}
                        type="button"
                        onClick={() => playTrack(idx)}
                        className={`flex items-center justify-between gap-2 rounded-[0.65rem] border px-2.5 py-1.5 text-left transition-colors ${
                          active
                            ? isYouTube
                              ? "border-accent/45 bg-[linear-gradient(135deg,color-mix(in_srgb,var(--primary)_28%,transparent),color-mix(in_srgb,var(--accent)_14%,transparent))] text-foreground"
                              : "border-[#1ed760]/45 bg-[#1db954]/22 text-white shadow-[inset_0_1px_0_rgba(206,255,224,0.28)]"
                            : isYouTube
                              ? "border-transparent text-muted-foreground hover:border-white/10 hover:bg-white/[0.06] hover:text-foreground"
                              : "border-transparent text-[#b4e8c7] hover:border-[#1ed760]/25 hover:bg-[#1db954]/12 hover:text-white"
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <span className="w-5 shrink-0 text-[length:var(--text-label)] tabular-nums opacity-70">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <span className="truncate text-[length:var(--text-small)] font-medium">
                            {track.title}
                          </span>
                          <span
                            className={`shrink-0 rounded-full border px-1.5 py-0.5 text-[0.6rem] font-semibold uppercase tracking-[0.04em] opacity-80 ${
                              isYouTube ? "border-border" : "border-[#1ed760]/35"
                            }`}
                          >
                            {track.source === "youtube" ? "YT" : "SP"}
                          </span>
                        </span>
                        {active && isYouTube && isPlaying ? (
                          <Pause className="size-3.5 shrink-0 text-accent" aria-hidden="true" />
                        ) : track.source === "spotify" ? (
                          <Music
                            className={`size-3.5 shrink-0 ${active ? "text-[#1ed760]" : "opacity-65"}`}
                            aria-hidden="true"
                          />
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
              <div className="flex items-center justify-between border-t border-border bg-white/[0.03] px-3.5 py-2.5">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={prev}
                    aria-label="Previous track"
                    className="flex size-8 items-center justify-center rounded-full text-foreground transition-colors hover:bg-white/10"
                  >
                    <SkipBack className="size-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={togglePlay}
                    aria-label={isPlaying ? "Pause track" : "Play track"}
                    className="flex size-9 items-center justify-center rounded-full border border-white/25 bg-[linear-gradient(135deg,color-mix(in_srgb,var(--primary)_90%,var(--accent)),var(--flare-violet))] text-primary-foreground shadow-[inset_0_1.5px_2px_0_rgba(255,255,255,0.45),0_0_18px_-4px_var(--accent)] transition-transform active:scale-95"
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
                    className="flex size-8 items-center justify-center rounded-full text-foreground transition-colors hover:bg-white/10"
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
                    className="flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-white/10 hover:text-foreground"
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
              <div className="flex items-center justify-between gap-2 border-t border-[#1ed760]/25 bg-[#082012]/45 px-3.5 py-2.5">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={prev}
                    aria-label="Previous track"
                    className="flex size-8 items-center justify-center rounded-full text-[#dfffe9] transition-colors hover:bg-[#1db954]/22"
                  >
                    <SkipBack className="size-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={next}
                    aria-label="Next track"
                    className="flex size-8 items-center justify-center rounded-full text-[#dfffe9] transition-colors hover:bg-[#1db954]/22"
                  >
                    <SkipForward className="size-4" aria-hidden="true" />
                  </button>
                </div>
                <span className="text-[length:var(--text-label)] tabular-nums text-[#a9e8c0]">
                  {String(currentIndex + 1).padStart(2, "0")}/
                  {String(tracks.length).padStart(2, "0")}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (fallbackYouTubeIndex >= 0) {
                      playTrack(fallbackYouTubeIndex);
                    }
                  }}
                  className="shrink-0 rounded-full border border-[#1ed760]/35 bg-[#1db954]/15 px-2.5 py-1 text-[length:var(--text-label)] font-semibold text-[#d7ffe5] transition-colors hover:border-[#1ed760]/60 hover:bg-[#1db954]/28"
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
