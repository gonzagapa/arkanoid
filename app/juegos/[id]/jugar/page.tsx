import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { gameRepository } from "@/db";
import { GamePlayer } from "@/components/player/game-player";

export async function generateStaticParams() {
  const games = await gameRepository.getGames();
  return games.map((g) => ({ id: g.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/juegos/[id]/jugar">): Promise<Metadata> {
  "use cache";
  const { id } = await params;
  const game = await gameRepository.getGame(id);
  return { title: game ? `Jugando ${game.title}` : "Juego no encontrado", description: game?.short };
}

export default function PlayPage({ params }: PageProps<"/juegos/[id]/jugar">) {
  return (
    <Suspense fallback={<div className="av-player"></div>}>
      <Player params={params} />
    </Suspense>
  );
}

async function Player({
  params,
}: {
  params: PageProps<"/juegos/[id]/jugar">["params"];
}) {
  const { id } = await params;
  const game = await gameRepository.getGame(id);
  if (!game) notFound();
  return <GamePlayer game={game} />;
}
