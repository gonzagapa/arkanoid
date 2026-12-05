import type { GameRepository } from "../repository";
import type { Game, ScoreRow } from "../types";
import { GAMES, seededScores } from "./data";

export class MockGameRepository implements GameRepository {
  async getGames(): Promise<Game[]> {
    return GAMES;
  }

  async getGame(id: string): Promise<Game | undefined> {
    return GAMES.find((g) => g.id === id);
  }

  async getScores(gameId: string, count: number): Promise<ScoreRow[]> {
    return seededScores(gameId.length * 17 + 3, count);
  }
}
