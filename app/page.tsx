import { gameRepository } from "@/db";
import { LibraryView } from "@/components/library/library-view";

export default async function Home() {
  const games = await gameRepository.getGames();
  return <LibraryView games={games} />;
}
