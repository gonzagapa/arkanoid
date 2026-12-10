import { DatabaseGameRepository } from "./database/database-repository";
import { MockGameRepository } from "./mock/mock-repository";
import type { GameRepository } from "./repository";

export const gameRepository: GameRepository =
  process.env.DATA_SOURCE === "database"
    ? new DatabaseGameRepository()
    : new MockGameRepository();
