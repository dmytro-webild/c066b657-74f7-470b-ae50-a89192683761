import { useCallback, useMemo, useState, type ReactNode } from "react";
import { TRACKS } from "@/data/music";
import {
  MusicPlayerContext,
  type MusicPlayerContextValue,
  type PlayerMode,
} from "@/context/musicPlayerState";

export function MusicPlayerProvider({ children }: { children: ReactNode }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [playerMode, setPlayerMode] = useState<PlayerMode>("youtube");

  const playTrack = useCallback((index: number) => {
    const safeIndex = ((index % TRACKS.length) + TRACKS.length) % TRACKS.length;
    setCurrentIndex(safeIndex);
    setPlayerMode("youtube");
    setIsOpen(true);
    setIsMinimized(false);
    setIsPlaying(true);
  }, []);

  const togglePlay = useCallback(() => {
    if (!isOpen) {
      setIsOpen(true);
      setIsMinimized(false);
      setIsPlaying(true);
      return;
    }
    setIsPlaying((prev) => !prev);
  }, [isOpen]);

  const next = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % TRACKS.length);
    setPlayerMode("youtube");
    setIsOpen(true);
    setIsPlaying(true);
  }, []);

  const prev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setPlayerMode("youtube");
    setIsOpen(true);
    setIsPlaying(true);
  }, []);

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

  const value = useMemo<MusicPlayerContextValue>(
    () => ({
      tracks: TRACKS,
      currentIndex,
      currentTrack: TRACKS[currentIndex] ?? TRACKS[0],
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
      openPlayer,
      closePlayer,
      toggleMinimized,
    }),
    [
      currentIndex,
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
