import { parseRequestBody, queryAll } from "@/lib/db.mjs";

export default async (req, res) => {
  const body = parseRequestBody(req.body);
  const slug = body["slug"];

  try {
    const result = queryAll(
      "SELECT * FROM songs2 WHERE user_id = ? AND slug = ?",
      [1, slug]
    );

    res.send(result);
  } catch (error) {
    res.status(400).send(error);
  }
};
