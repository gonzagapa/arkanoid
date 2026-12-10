import type { GameRepository } from "../repository";
import type { Game, ScoreRow } from "../types";

export class DatabaseGameRepository implements GameRepository {
  async getGames(): Promise<Game[]> {
    throw new Error("No implementado");
  }

  async getGame(id: string): Promise<Game | undefined> {
    void id;
    throw new Error("No implementado");
  }

  async getScores(gameId: string, count: number): Promise<ScoreRow[]> {
    void gameId;
    void count;
    throw new Error("No implementado");
  }
}
