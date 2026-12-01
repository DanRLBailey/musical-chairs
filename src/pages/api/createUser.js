import { parseRequestBody, queryRun } from "@/lib/db.mjs";

export default async (req, res) => {
  const bcrypt = require("bcrypt");
  const saltRounds = 10;

  const body = parseRequestBody(req.body);
  const email = body["email"];
  const password = body["password"];
  const displayName = body["displayName"];
  const username = body["username"];
  const hashedPass = await bcrypt.hash(password, saltRounds);

  try {
    const newUser = queryRun(
      `INSERT INTO users2 (
        created_at, email, password, last_login, permission_level,
        display_name, user_name, saved
      ) VALUES (CURRENT_TIMESTAMP, ?, ?, NULL, ?, ?, ?, NULL)`,
      [email, hashedPass, "user", displayName, username ?? ""]
    );

    res.status(200).send(newUser);
  } catch (error) {
    res.status(400).send(error);
  }
};
