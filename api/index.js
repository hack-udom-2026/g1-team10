import express from "express";
import { createServer } from "node:http";
import { httpServerHandler } from "cloudflare:node";
import { env } from "cloudflare:workers";

const app = express();
app.use(express.json());

let tableReady;
function ensureTable() {
  if (!tableReady) {
    tableReady = env.DB.prepare(
      "CREATE TABLE IF NOT EXISTS items (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL)"
    ).run();
  }
  return tableReady;
}

app.get("/api/items", async (req, res) => {
  await ensureTable();
  const { results } = await env.DB.prepare("SELECT id, title FROM items ORDER BY id").all();
  res.json(results);
});

app.post("/api/items", async (req, res) => {
  await ensureTable();
  const title = String(req.body.title || "").trim();
  if (title === "") {
    return res.status(400).json({ error: "ชื่อการบ้านว่าง" });
  }
  const item = await env.DB.prepare("INSERT INTO items (title) VALUES (?) RETURNING *")
    .bind(title)
    .first();
  res.status(201).json(item);
});

app.put("/api/items/:id", async (req, res) => {
  await ensureTable();
  const title = String(req.body.title || "").trim();
  if (title === "") {
    return res.status(400).json({ error: "ชื่อการบ้านว่าง" });
  }
  const item = await env.DB.prepare("UPDATE items SET title = ? WHERE id = ? RETURNING *")
    .bind(title, req.params.id)
    .first();
  if (!item) {
    return res.status(404).json({ error: "ไม่พบรายการ" });
  }
  res.json(item);
});

app.delete("/api/items/:id", async (req, res) => {
  await ensureTable();
  const result = await env.DB.prepare("DELETE FROM items WHERE id = ?")
    .bind(req.params.id)
    .run();
  if (result.changes === 0) {
    return res.status(404).json({ error: "ไม่พบรายการ" });
  }
  res.status(204).end();
});

createServer(app).listen(8080);
export default httpServerHandler({ port: 8080 });
