import express from "express";
import { createServer } from "node:http";
import { httpServerHandler } from "cloudflare:node";
import { env } from "cloudflare:workers";

const app = express();
app.use(express.json());

const items = [
  { id: 1, title: "งานบ้านทำความสะอาดห้อง" },
  { id: 2, title: "อ่านหนังสือภาษาอังกฤษ 10 หน้า" },
  { id: 3, title: "ฝึกซ้อมกีตาร์ 30 นาที" }
];
let nextId = 4;

app.get("/api/items", (req, res) => {
  res.json(items);
});

app.post("/api/items", (req, res) => {
  const title = String(req.body.title || "").trim();
  if (title === "") {
    return res.status(400).json({ error: "ชื่อการบ้านว่าง" });
  }
  const item = { id: nextId++, title: title };
  items.push(item);
  res.status(201).json(item);
});

app.put("/api/items/:id", (req, res) => {
  const item = items.find((i) => i.id === Number(req.params.id));
  if (!item) {
    return res.status(404).json({ error: "ไม่พบรายการ" });
  }
  const title = String(req.body.title || "").trim();
  if (title !== "") {
    item.title = title;
  }
  res.json(item);
});

app.delete("/api/items/:id", (req, res) => {
  const index = items.findIndex((i) => i.id === Number(req.params.id));
  if (index === -1) {
    return res.status(404).json({ error: "ไม่พบรายการ" });
  }
  items.splice(index, 1);
  res.status(204).end();
});

createServer(app).listen(8080);
export default httpServerHandler({ port: 8080 });
