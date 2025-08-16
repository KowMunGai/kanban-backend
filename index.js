import express from "express";
import bodyParser from "body-parser";
import pg from "pg";
import env from "dotenv";
import cors from "cors";

env.config();
const app = express();
const pgUser = process.env.PG_USER;
const pgHost = process.env.PG_HOST;
const pgDB = process.env.PG_DATABASE;
const pgPassword = process.env.PG_PASSWORD;
const pgPort = process.env.PG_PORT;
const port = process.env.PORT;

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));
app.use(express.json());
app.use(cors());

const db = new pg.Client({
	user: pgUser,
  host: pgHost,
  database: pgDB,
  password: pgPassword,
  port: pgPort,
});

(async () => {
  try {
    await db.connect();

    // Create table if it doesn't exist
    await db.query(`
      CREATE TABLE IF NOT EXISTS tickets (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT,
        contact TEXT,
        status TEXT DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    console.log("✅ Table check/creation done");
  } catch (err) {
    console.error("❌ Database connection or setup failed:", err);
    process.exit(1);
  }
})();

app.get("/", (_req, res) => {
  res.send("Hello World");
});

app.get("/tickets", async (_req, res) => {
  try {
    const result = await db.query("SELECT * FROM tickets");
    res.json(result.rows);
  } catch (err) {
    console.log(err);
}});

app.post("/add", async (_req, res) => {
  const data = _req.body;

  try {
    console.log(data);
    await db.query("INSERT INTO tickets (title, description, contact) VALUES ($1, $2, $3)", [data.title, data.description, data.contact]);
    res.json(data);
  } catch (err) {
    console.log(err);
}});

app.put("/edit", async (_req, res) => {
  const data = _req.body;

  try {
    await db.query("UPDATE tickets SET title=$1, description=$2, contact=$3, status=$4, updated_at=CURRENT_TIMESTAMP WHERE id=$5",
      [data.title, data.description, data.contact, data.status, data.id]);
    res.json(data);
  } catch (err) {
    console.log(err);
}});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});