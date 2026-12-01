import { parseRequestBody, queryRun } from "@/lib/db.mjs";

export default async (req, res) => {
  const body = parseRequestBody(req.body);

  try {
    const result = queryRun(
      `INSERT INTO songs2 (
        name, artist, slug, lines, link, capo, "key", tuning, duration,
        difficulty, created_at, last_updated, user_id, deleted, tabs,
        instrument, status, access
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP, ?, 0, ?, ?, ?, ?)`,
      [
        body["name"],
        body["artist"],
        body["slug"],
        JSON.stringify(body["lines"]),
        body["link"],
        body["capo"] ? parseInt(body["capo"], 10) : 0,
        body["key"] ?? "",
        body["tuning"] !== "" ? body["tuning"] : "Standard",
        body["duration"] ? parseInt(body["duration"], 10) : 0,
        body["difficulty"] ? parseInt(body["difficulty"], 10) : 0,
        1,
        body["tabs"] == null ? null : JSON.stringify(body["tabs"]),
        body["instrument"] !== "" ? body["instrument"] : "guitar",
        body["status"] !== "" ? body["status"] : "draft",
        body["access"] !== "" ? body["access"] : "public",
      ]
    );

    res.send(result);
  } catch (error) {
    res.status(400).send(error);
  }
};
