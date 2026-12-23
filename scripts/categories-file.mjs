/** Reads and writes src/games/categories.json. Written with five games to a line, because five is what a row of the home page shows. */
import { readFileSync, writeFileSync } from "node:fs";

const FILE = "src/games/categories.json";
const PER_LINE = 5;

export const readCategories = () => JSON.parse(readFileSync(FILE, "utf8"));

export function categoriesText(data) {
  const lists = [];
  const text = JSON.stringify(data, (key, value) => (key === "games" ? `list:${lists.push(value) - 1}` : value), 2);
  return `${text.replace(/"list:(\d+)"/g, (_, i) => {
    const lines = [];
    for (let at = 0; at < lists[i].length; at += PER_LINE) lines.push(`        ${lists[i].slice(at, at + PER_LINE).map((slug) => JSON.stringify(slug)).join(", ")}`);
    return `[\n${lines.join(",\n")}\n      ]`;
  })}\n`;
}

export const writeCategories = (data) => writeFileSync(FILE, categoriesText(data));
