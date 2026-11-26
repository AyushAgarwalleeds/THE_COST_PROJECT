"use client";
import { useState } from "react";
import { boms, items, stockBalance } from "../src/domain/stock";
import type { Book, Command } from "../src/domain/types";
import { money, scaled, today } from "./format";
export default function Stock({
  book,
  post,
  canPost,
}: {
  book: Book;
  post: (c: Command) => Promise<void>;
  canPost: boolean;
}) {
  const [task, setTask] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [parts, setParts] = useState(1);
  const master = items(book),
    recipes = boms(book),
    moves = book.movements || [];
  return (
    <>
      <section className="panel">
        <header>
          <h2>Stock on hand</h2>
          {canPost && (
            <div className="row">
              {[
                ["item", "New item"],
                ["bom", "Define recipe"],
                ["produce", "Record production"],
              ].map(([v, t]) => (
                <button
                  className="outline"
                  key={v}
                  onClick={() => {
                    setTask(task === v ? "" : v);
                    setError("");
                    setParts(1);
                  }}
                >
                  {t}
                </button>
              ))}
            </div>
          )}
        </header>
        {task && (
          <form
            key={task}
            className="form"
            onSubmit={async (e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget),
                v = (k: string) => String(data.get(k) || "").trim(),
                base = { id: crypto.randomUUID(), date: v("date") };
              setBusy(true);
              setError("");
              try {
                let cmd: Command;
                if (task === "item")
                  cmd = {
                    ...base,
                    type: "item",
                    sku: v("sku").toUpperCase(),
                    name: v("name"),
                    unit: v("unit"),
                    category: v("category") as "material" | "finished",
                  };
                else if (task === "bom")
                  cmd = {
                    ...base,
                    type: "bom",
                    output: v("output"),
                    components: Array.from({ length: parts }, (_, i) => ({
                      sku: v("sku" + i),
                      quantityMilli: scaled(v("qty" + i), 3),
                    })),
                  };
                else
                  cmd = {
                    ...base,
                    type: "produce",
                    bomId: v("bom"),
                    quantityMilli: scaled(v("qty"), 3),
                    reference: v("reference"),
                  };
                await post(cmd);
                setTask("");
              } catch (e) {
                setError(e instanceof Error ? e.message : "Posting failed.");
              } finally {
                setBusy(false);
              }
            }}
          >
            <label>
              Effective date
              <input type="date" name="date" defaultValue={today()} required />
            </label>
            {task === "item" ? (
              <>
                <div className="grid2">
                  <label>
                    SKU
                    <input required name="sku" maxLength={40} />
                  </label>
                  <label>
                    Item name
                    <input required name="name" />
                  </label>
                </div>
                <div className="grid2">
                  <label>
                    Unit
                    <input name="unit" required placeholder="kg or pcs" />
                  </label>
                  <label>
                    Category
                    <select name="category">
                      <option value="material">Material</option>
                      <option value="finished">Finished product</option>
                    </select>
                  </label>
                </div>
              </>
            ) : task === "bom" ? (
              <>
                <label>
                  Finished SKU
                  <select name="output" required>
                    {master
                      .filter((i) => i.category === "finished")
                      .map((i) => (
                        <option key={i.sku}>{i.sku}</option>
                      ))}
                  </select>
                </label>
                {Array.from({ length: parts }, (_, i) => (
                  <div className="grid2" key={i}>
                    <label>
                      Material {i + 1}
                      <select name={"sku" + i} required>
                        {master
                          .filter((m) => m.category === "material")
                          .map((m) => (
                            <option key={m.sku}>{m.sku}</option>
                          ))}
                      </select>
                    </label>
                    <label>
                      Quantity per finished unit
                      <input required name={"qty" + i} inputMode="decimal" />
                    </label>
                  </div>
                ))}
                <button
                  className="outline"
                  type="button"
                  onClick={() => setParts(parts + 1)}
                >
                  Add material
                </button>
              </>
            ) : (
              <>
                <label>
                  Recipe revision
                  <select name="bom" required>
                    {recipes.map((r, i) => (
                      <option key={r.id} value={r.id}>
                        {r.output} · {r.date} · #{i + 1}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="grid2">
                  <label>
                    Output quantity
                    <input name="qty" inputMode="decimal" required />
                  </label>
                  <label>
                    Production reference
                    <input required name="reference" />
                  </label>
                </div>
              </>
            )}
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
            <button disabled={busy} className="btn">
              {task === "item"
                ? "Create item"
                : task === "bom"
                  ? "Save recipe revision"
                  : "Post production"}
            </button>
          </form>
        )}
        {master.length ? (
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>SKU</th>
                  <th>Item</th>
                  <th>Unit</th>
                  <th className="num">On hand</th>
                  <th className="num">Book value</th>
                </tr>
              </thead>
              <tbody>
                {master.map((i) => {
                  const b = stockBalance(moves, i.sku);
                  return (
                    <tr key={i.sku}>
                      <td>{i.sku}</td>
                      <td>{i.name}</td>
                      <td>{i.unit}</td>
                      <td className="num">{b.quantity / 1000}</td>
                      <td className="num">{money(b.value)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="empty">
            Create an item, then select its SKU on a purchase bill to receive
            stock.
          </p>
        )}
      </section>
      <section className="panel">
        <h2>Stock movements</h2>
        {moves.length ? (
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>SKU</th>
                  <th>Source</th>
                  <th className="num">Quantity</th>
                  <th className="num">Value</th>
                </tr>
              </thead>
              <tbody>
                {moves
                  .toReversed()
                  .slice(0, 200)
                  .map((m, i) => (
                    <tr key={i}>
                      <td>{m.date}</td>
                      <td>{m.sku}</td>
                      <td>
                        {
                          book.journals.find((j) => j.id === m.operationId)
                            ?.memo
                        }
                      </td>
                      <td className="num">{m.quantityMilli / 1000}</td>
                      <td className="num">{money(m.value)}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="empty">No stock movements posted.</p>
        )}
      </section>
    </>
  );
}
