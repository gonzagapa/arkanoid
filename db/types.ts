export type Category = "ARCADE" | "PUZZLE" | "SHOOTER" | "VERSUS";
export const CATS = ["TODOS", "ARCADE", "PUZZLE", "SHOOTER", "VERSUS"] as const;
export type CatFilter = (typeof CATS)[number];

export type CoverId =
  | "cover-bricks"
  | "cover-tetro"
  | "cover-snake"
  | "cover-glot"
  | "cover-invaders"
  | "cover-rocas"
  | "cover-rana"
  | "cover-duelo";

export type Game = {
  id: string; // slug: "bloque-buster", "caida", ...
  title: string;
  short: string;
  long: string;
  cat: Category;
  cover: CoverId;
  color: "cyan" | "magenta" | "yellow" | "green";
  best: number;
  plays: string; // ya formateado: "12.4K"
};

export type ScoreRow = {
  rank: number;
  name: string;
  score: number;
  date: string; // "DD/MM/2026"
};
