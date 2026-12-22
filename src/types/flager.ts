export type FlagerStatus = 'waiting' | 'playing' | 'round_end' | 'finished';

export interface RoundResult {
  flagCode: string;
  isCorrect: boolean;
  attempts: number;
  points: number;
  /** Seconds into the round when the flag was named. */
  seconds?: number;
}

import type { GameNotification } from './notification';

/** Kept as an alias so existing imports keep working. */
export type FlagerNotification = GameNotification;

export interface FlagerPlayerState {
  id: string;
  name: string;
  avatarUrl: string;
  isHost: boolean;

  // Current state
  score: number;
  guesses: string[]; // Country codes the player entered in the current round
  hasFinishedRound: boolean;
  roundScore: number;

  // History
  history: RoundResult[];

  // Between-round synchronization
  isReadyForNextRound: boolean;
  /** Seconds into the round of this round's right answer, until it is written into history. */
  roundSeconds?: number;
}

export interface FlagerState {
  players: FlagerPlayerState[];
  status: FlagerStatus;

  targetChain: string[]; // Country codes for the whole game (the answers)
  currentRoundIndex: number;

  roundStartTime: number; // Round start timestamp for the timer
  /** When the round closed; the next one starts on its own a minute later. */
  roundEndedAt?: number;
  /** How many players the match began with; fewer may be left at its end. */
  startedPlayers?: number;
  /** Seconds spent guessing across the rounds so far — the match's length for the statistics. */
  playedSeconds?: number;
  lastActionTime: number;
  version: number;

  // Player notifications (e.g. someone left)
  notifications?: FlagerNotification[];

  gameType: 'flager';
  settings: {
    maxPlayers: number;
    totalRounds: number;
    roundDuration: number;
  };
}