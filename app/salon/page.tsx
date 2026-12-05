import type { Metadata } from "next";
import { gameRepository } from "@/db";
import { HallView } from "@/components/hall/hall-view";
import type { ScoreRow } from "@/db/types";

export const metadata: Metadata = {
  title: "Salón de la Fama",
  description: "Los mejores puntajes de cada juego de Arcade Vault.",
};

export default async function SalonPage() {
  const games = await gameRepository.getGames();
  const entries = await Promise.all(
    games.map(
      async (g) => [g.id, await gameRepository.getScores(g.id, 12)] as const,
    ),
  );
  const scores: Record<string, ScoreRow[]> = Object.fromEntries(entries);
  return <HallView games={games} scores={scores} />;
}
