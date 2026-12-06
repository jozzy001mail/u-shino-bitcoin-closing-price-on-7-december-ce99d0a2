import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

// Bitcoin Closing Price on 7 December: one exact BTC price in USD plus one
// sentence of concrete reasoning. Fresh call made 6 Dec ~06:10 WAT, when BTC
// traded near $44,000 after closing 5 Dec at $45,028 and 3 Dec at $52,853.
const entry =
  "Bitcoin closes 7 December at $43,800. The two-day slide from $52,853 to $44,000 broke the $45,000 support, and sellers pressing that broken level should drag the close a little lower.";

// Gate: the entry must be UTF-8 text of 1-240 characters, not only
// whitespace, with no leading/trailing whitespace wasting the budget.
const chars = [...entry];
if (
  chars.length < 1 ||
  chars.length > 240 ||
  entry.trim() !== entry ||
  entry.trim().length === 0
) {
  throw new Error(`Entry violates the 1-240 char gate (length ${chars.length}).`);
}

// The judge rewards exactly one exact price: the call itself (the first
// sentence) must name one price and one price only, so a second guess or a
// range in the call is rejected before anything is written. The reasoning
// sentence may still name the levels behind the call.
const call = entry.split(". ")[0];
const prices = [...call.matchAll(/\$[\d,]+/g)].map((m) =>
  Number(m[0].slice(1).replace(/,/g, "")),
);
if (prices.length !== 1 || prices[0] < 1000 || prices[0] > 1000000) {
  throw new Error(
    `Price call must name exactly one plausible BTC price (found ${prices.length}).`,
  );
}

const outPath = process.env.OUTPUT_PATH ?? "/output/entry.txt";
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, entry, "utf8");
