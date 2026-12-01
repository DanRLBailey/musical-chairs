import { parseRequestBody, queryAll } from "@/lib/db.mjs";

export default async (req, res) => {
  const body = parseRequestBody(req.body);
  const query = body["query"];

  try {
    const result = queryAll(
      `SELECT * FROM songs2
      WHERE status = ?
        AND access = ?
        AND deleted = 0
        AND (name LIKE ? OR artist LIKE ?)`,
      ["published", "public", `%${query}%`, `%${query}%`]
    );

    res.send(result);
  } catch (error) {
    res.status(400).send(error);
  }
};
