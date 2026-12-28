import { useCallback, useMemo, useState, type ReactNode } from "react";
import { TRACKS, type Track } from "@/data/music";
import {
  MusicPlayerContext,
  type MusicPlayerContextValue,
  type PlayerMode,
} from "@/context/musicPlayerState";

const canAutoPlayYouTube = (track: Track | undefined) =>
  track?.source === "youtube" && Boolean(track.youtubeId);

export function MusicPlayerProvider({ children }: { children: ReactNode }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [playerMode, setPlayerModeState] = useState<PlayerMode>("youtube");

  const selectTrack = useCallback((index: number) => {
    const safeIndex = ((index % TRACKS.length) + TRACKS.length) % TRACKS.length;
    const target = TRACKS[safeIndex];
    const mode: PlayerMode = target?.source === "spotify" ? "spotify" : "youtube";
    setCurrentIndex(safeIndex);
    setPlayerModeState(mode);
    setIsOpen(true);
    setIsMinimized(false);
    setIsPlaying(mode === "youtube" && canAutoPlayYouTube(target));
  }, []);

  const playTrack = useCallback(
    (index: number) => {
      selectTrack(index);
    },
    [selectTrack],
  );

  const togglePlay = useCallback(() => {
    const target = TRACKS[currentIndex];
    if (!isOpen) {
      const mode: PlayerMode = target?.source === "spotify" ? "spotify" : "youtube";
      setPlayerModeState(mode);
      setIsOpen(true);
      setIsMinimized(false);
      setIsPlaying(mode === "youtube" && canAutoPlayYouTube(target));
      return;
    }
    if (playerMode === "spotify" || !target?.youtubeId) {
      setIsPlaying(false);
      return;
    }
    setIsPlaying((prev) => !prev);
  }, [isOpen, currentIndex, playerMode]);

  const next = useCallback(() => {
    selectTrack(currentIndex + 1);
  }, [currentIndex, selectTrack]);

  const prev = useCallback(() => {
    selectTrack(currentIndex - 1);
  }, [currentIndex, selectTrack]);

  const setPlayerMode = useCallback(
    (mode: PlayerMode) => {
      const target = TRACKS[currentIndex];
      setPlayerModeState(mode);
      if (mode === "spotify" || !target?.youtubeId) {
        setIsPlaying(false);
      } else {
        setIsPlaying(true);
      }
    },
    [currentIndex],
  );

  const toggleMute = useCallback(() => {
    setIsMuted((m) => !m);
  }, []);

  const openPlayer = useCallback(() => {
    setIsOpen(true);
    setIsMinimized(false);
  }, []);

  const closePlayer = useCallback(() => {
    setIsPlaying(false);
    setIsOpen(false);
    setIsMinimized(false);
  }, []);

  const toggleMinimized = useCallback(() => {
    setIsMinimized((prev) => !prev);
  }, []);

  const currentTrack = TRACKS[currentIndex] ?? TRACKS[0];
  const effectiveIsPlaying =
    isPlaying && playerMode === "youtube" && Boolean(currentTrack.youtubeId);

  const value = useMemo<MusicPlayerContextValue>(
    () => ({
      tracks: TRACKS,
      currentIndex,
      currentTrack,
      isPlaying: effectiveIsPlaying,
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
      openPlayer,
      closePlayer,
      toggleMinimized,
    }),
    [
      currentIndex,
      currentTrack,
      effectiveIsPlaying,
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
      openPlayer,
      closePlayer,
      toggleMinimized,
    ],
  );

  return (
    <MusicPlayerContext.Provider value={value}>
      {children}
    </MusicPlayerContext.Provider>
  );
}
