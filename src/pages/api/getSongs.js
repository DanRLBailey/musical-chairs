import { parseRequestBody, queryAll } from "@/lib/db.mjs";

export default async (req, res) => {
  const body = parseRequestBody(req.body);
  const userId = body["userId"];
  let saved = body["saved"];

  if (typeof saved === "string") {
    try {
      saved = JSON.parse(saved);
    } catch {
      saved = saved.split(",");
    }
  }

  const savedIds = (Array.isArray(saved) ? saved : [saved])
    .map(Number)
    .filter((id) => Number.isSafeInteger(id) && id > 0);

  try {
    const savedExpression = savedIds.length
      ? `CASE WHEN id IN (${savedIds.map(() => "?").join(", ")}) THEN 1 ELSE 0 END AS saved,`
      : "";
    const ownerConditions = [
      "user_id = ?",
      "deleted = 0",
      ...(!userId ? ["access = 'public'", "status = 'published'"] : []),
    ];
    const savedCondition = savedIds.length
      ? ` OR id IN (${savedIds.map(() => "?").join(", ")})`
      : "";
    const values = [
      ...savedIds,
      userId ?? 1,
      ...savedIds,
    ];

    const songs = queryAll(
      `SELECT ${savedExpression} * FROM songs2 WHERE (${ownerConditions.join(
        " AND "
      )})${savedCondition}`,
      values
    );

    res.send(
      savedIds.length
        ? songs.map((song) => ({ ...song, saved: Boolean(song.saved) }))
        : songs
    );
  } catch (error) {
    res.status(400).send(error);
  }
};
