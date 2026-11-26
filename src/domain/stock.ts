import type { Book, Command, Movement } from "./types.ts";
import { add, ensure, fields, integer, small, word } from "./validation.ts";
export type Item = Extract<Command, { type: "item" }>;
export type Bom = Extract<Command, { type: "bom" }>;
export const items = (b: Book) =>
  b.commands.filter((c): c is Item => c.type === "item");
export const boms = (b: Book) =>
  b.commands.filter((c): c is Bom => c.type === "bom");
export function item(b: Book, sku: string, day: string) {
  const result = items(b).find((i) => i.sku === sku && i.date <= day);
  ensure(result, "Unknown SKU on this posting date.");
  return result;
}
export const stockAccount = (i: Item) =>
  i.category === "material" ? "1400" : "1410";
export function stockBalance(movements: Movement[], sku: string) {
  let quantity = 0,
    value = 0,
    lastDate = "";
  for (const m of movements)
    if (m.sku === sku) {
      quantity = add(quantity, m.quantityMilli);
      value = add(value, m.value);
      lastDate = m.date;
    }
  return { quantity, value, lastDate };
}
export function itemMaster(b: Book, c: Item) {
  fields(c, ["type", "id", "date", "sku", "category", "name", "unit"]);
  ensure(
    typeof c.sku === "string" && /^[A-Z0-9][A-Z0-9_-]{0,39}$/.test(c.sku),
    "Enter a SKU using uppercase letters, numbers, dashes or underscores.",
  );
  word(c.name, "item name");
  word(c.unit, "unit", 15);
  ensure(
    c.category === "material" || c.category === "finished",
    "Choose a stock category.",
  );
  ensure(!items(b).some((i) => i.sku === c.sku), "SKU already exists.");
}
export function validateBom(b: Book, c: Bom) {
  fields(c, ["id", "type", "date", "output", "components"]);
  ensure(
    item(b, c.output, c.date).category === "finished",
    "Choose a finished item for output.",
  );
  ensure(
    Array.isArray(c.components) &&
      c.components.length > 0 &&
      c.components.length <= 60,
    "A recipe requires 1 to 60 materials.",
  );
  const seen = new Set<string>();
  for (const part of c.components) {
    fields(part, ["sku", "quantityMilli"]);
    ensure(
      item(b, part.sku, c.date).category === "material",
      "Recipe inputs must be materials.",
    );
    ensure(!seen.has(part.sku), "Duplicate material in recipe.");
    seen.add(part.sku);
    integer(part.quantityMilli, "component quantity", 1);
  }
}
export function move(
  movements: Movement[],
  key: { id: string; date: string },
  sku: string,
  quantity: number,
  value?: number,
) {
  const balance = stockBalance(movements, sku);
  ensure(
    key.date >= balance.lastDate,
    "Stock movements must be entered in date order for each SKU.",
  );
  ensure(
    add(balance.quantity, quantity) >= 0,
    "Insufficient stock for " + sku + ".",
  );
  let cost = value;
  if (cost === undefined) {
    ensure(
      quantity < 0 && balance.quantity > 0,
      "A stock issue requires available inventory.",
    );
    const num = BigInt(balance.value) * BigInt(-quantity),
      den = BigInt(balance.quantity);
    cost = -small((2n * num + den) / (2n * den));
  }
  const after = add(balance.value, cost);
  ensure(
    after >= 0 && (balance.quantity + quantity !== 0 || after === 0),
    "Stock valuation would be inconsistent.",
  );
  movements.push({
    operationId: key.id,
    date: key.date,
    sku,
    quantityMilli: quantity,
    value: cost,
  });
  return cost;
}
export function production(
  b: Book,
  c: Extract<Command, { type: "produce" }>,
  movements: Movement[],
) {
  fields(c, ["id", "date", "type", "bomId", "quantityMilli", "reference"]);
  word(c.reference, "production reference");
  integer(c.quantityMilli, "output quantity", 1);
  ensure(
    !b.commands.some(
      (x) => x.type === "produce" && x.reference === c.reference,
    ),
    "Production reference already used.",
  );
  const bom = boms(b).find((x) => x.id === c.bomId && x.date <= c.date);
  ensure(bom, "Choose a valid recipe revision.");
  let consumed = 0;
  for (const part of bom.components) {
    const numerator = BigInt(part.quantityMilli) * BigInt(c.quantityMilli);
    ensure(
      numerator % 1000n === 0n,
      "Required material is below the supported quantity precision.",
    );
    consumed = add(
      consumed,
      -move(movements, c, part.sku, -small(numerator / 1000n)),
    );
  }
  ensure(consumed > 0, "Production requires positive material cost.");
  move(movements, c, bom.output, c.quantityMilli, consumed);
  return consumed;
}
