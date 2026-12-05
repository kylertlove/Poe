import { DEFAULT_SEED, Game } from "./engine/game";

const canvas = document.getElementById("game");
if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error("Missing #game canvas element");
}

// `?seed=<integer>` picks the level. A missing or invalid value uses the default seed.
const param = new URLSearchParams(window.location.search).get("seed");
const parsed = param === null ? NaN : Number(param);
const seed = Number.isInteger(parsed) ? parsed : DEFAULT_SEED;

new Game(canvas, seed).start().catch((error: unknown) => {
  console.error(error);
});
