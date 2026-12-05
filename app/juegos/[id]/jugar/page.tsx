import { notFound } from "next/navigation";
import { Suspense } from "react";
import { gameRepository } from "@/db";
import { GamePlayer } from "@/components/player/game-player";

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
