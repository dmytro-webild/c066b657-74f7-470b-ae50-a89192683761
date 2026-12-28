import { createContext, useContext } from "react";
import type { Track } from "@/data/music";

export type PlayerMode = "youtube" | "spotify";

export type MusicPlayerContextValue = {
  tracks: Track[];
  currentIndex: number;
  currentTrack: Track;
  isPlaying: boolean;
  isOpen: boolean;
  isMinimized: boolean;
  isMuted: boolean;
  playerMode: PlayerMode;
  playTrack: (index: number) => void;
  togglePlay: () => void;
  next: () => void;
  prev: () => void;
  toggleMute: () => void;
  setPlayerMode: (mode: PlayerMode) => void;
  openPlayer: () => void;
  closePlayer: () => void;
  toggleMinimized: () => void;
};

export const MusicPlayerContext = createContext<MusicPlayerContextValue | null>(null);

export function useMusicPlayer() {
  const ctx = useContext(MusicPlayerContext);
  if (!ctx) {
    throw new Error("useMusicPlayer must be used within MusicPlayerProvider");
  }
  return ctx;
}
