import type { FlagerPlayerState, RoundResult } from '@/types/flager';

export const FLAGER_BASE_SCORE = 1000;
export const FLAGER_MIN_SCORE = 10;
export const FLAGER_GUESS_PENALTY = 50;   // per attempt after the first
export const FLAGER_TIME_PENALTY = 10;    // per second

/**
 * Points for a guessed flag: base 1000, -50 per extra attempt,
 * -10 per second, minimum 10.
 */
export const calcFlagerPoints = (attemptsUsed: number, timeTakenSeconds: number): number => {
  const guessPenalty = (attemptsUsed - 1) * FLAGER_GUESS_PENALTY;
  const timePenalty = Math.floor(timeTakenSeconds * FLAGER_TIME_PENALTY);
  return Math.max(FLAGER_MIN_SCORE, FLAGER_BASE_SCORE - guessPenalty - timePenalty);
};

/**
 * How long the between-rounds screen waits on players who never press
 * "next" — a closed tab would otherwise hold the next round back for good.
 */
export const FLAGER_BETWEEN_ROUNDS_SECONDS = 60;

/**
 * Who won a finished match — the one rule the result screen, its sound, the
 * statistics and the series score all read.
 *
 * Played together, the top score wins, and a tie wins for everyone on it;
 * when nobody scored, nobody won. Played alone there is no one to beat, so a
 * win is naming more than half of the flags. `started` is how many began the
 * match: whoever stays after a rival walks out was not playing alone.
 */
export const flagerWinners = <T extends { score: number; history?: RoundResult[] }>(
  players: readonly T[],
  rounds: number,
  started: number = players.length
): T[] => {
  if (started === 1 && players.length === 1) {
    const guessed = (players[0].history || []).filter((h) => h.isCorrect).length;
    return guessed * 2 > rounds ? [...players] : [];
  }
  const top = Math.max(0, ...players.map((p) => p.score || 0));
  return top > 0 ? players.filter((p) => (p.score || 0) === top) : [];
};

/**
 * Right answers per hundred guesses. `openTarget` is the flag of the round
 * being played: its guesses are not in the history yet. Once the round has
 * closed they are, so pass null — counting both doubled the last round.
 */
export const calcFlagerAccuracy = (
  player: Pick<FlagerPlayerState, 'guesses' | 'history'>,
  openTarget: string | null
): number => {
  const history = player.history || [];
  const open = openTarget === null ? [] : player.guesses || [];
  const total = history.reduce((sum, h) => sum + (h.attempts || 0), 0) + open.length;
  if (total === 0) return 0;
  const right = history.filter((h) => h.isCorrect).length
    + (openTarget !== null && open.includes(openTarget.toLowerCase()) ? 1 : 0);
  return Math.round((right / total) * 100);
};
