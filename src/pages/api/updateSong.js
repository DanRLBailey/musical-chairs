import { parseRequestBody, queryRun } from "@/lib/db.mjs";

export default async (req, res) => {
  const body = parseRequestBody(req.body);

  try {
    const result = queryRun(
      `UPDATE songs2 SET
        name = ?,
        artist = ?,
        "lines" = ?,
        link = ?,
        capo = ?,
        "key" = ?,
        tuning = ?,
        duration = ?,
        difficulty = ?,
        last_updated = CURRENT_TIMESTAMP,
        tabs = ?,
        instrument = ?,
        status = ?,
        access = ?
      WHERE slug = ?`,
      [
        body["name"],
        body["artist"],
        JSON.stringify(body["lines"]),
        body["link"],
        body["capo"] ? parseInt(body["capo"], 10) : 0,
        body["key"] ?? "",
        body["tuning"],
        body["duration"] ? parseInt(body["duration"], 10) : 0,
        body["difficulty"] ? parseInt(body["difficulty"], 10) : 0,
        body["tabs"] == null ? null : JSON.stringify(body["tabs"]),
        body["instrument"],
        body["status"],
        body["access"],
        body["slug"],
      ]
    );

    res.send(result);
  } catch (error) {
    res.status(400).send(error);
  }
};
