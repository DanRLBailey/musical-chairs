import { queryAll } from "@/lib/db.mjs";

export default async (req, res) => {
  const instruments = ["guitar", "fingerstyle guitar", "keyboard", "bass"];

  try {
    const result = instruments.flatMap((instrument) =>
      queryAll(
        `SELECT * FROM songs2
        WHERE status = ? AND access = ? AND deleted = 0 AND instrument = ?
        LIMIT 20`,
        ["published", "public", instrument]
      )
    );

    res.send(result);
  } catch (error) {
    res.status(400).send(error);
  }
};
