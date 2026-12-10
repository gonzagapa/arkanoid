import type { Game, ScoreRow } from "./types";

export interface GameRepository {
  getGames(): Promise<Game[]>;
  getGame(id: string): Promise<Game | undefined>;
  getScores(gameId: string, count: number): Promise<ScoreRow[]>;
}
