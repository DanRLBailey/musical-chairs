import { parseRequestBody, queryAll } from "@/lib/db.mjs";

export default async (req, res) => {
  const body = parseRequestBody(req.body);
  const userId = body["userId"];
  const slugs = body["slugs"];

  try {
    if (!Array.isArray(slugs)) {
      throw new Error("slugs must be an array.");
    }
    if (slugs.length === 0) {
      return res.send([]);
    }

    const placeholders = slugs.map(() => "?").join(", ");
    const result = queryAll(
      `SELECT * FROM songs2 WHERE user_id = ? AND slug IN (${placeholders})`,
      [userId, ...slugs]
    );

    res.send(result);
  } catch (error) {
    res.status(400).send(error);
  }
};
