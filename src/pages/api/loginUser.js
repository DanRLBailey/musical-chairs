import { parseRequestBody, queryGet, queryRun } from "@/lib/db.mjs";

export default async (req, res) => {
  const bcrypt = require("bcrypt");
  const body = parseRequestBody(req.body);
  const email = body["email"];
  const password = body["password"];

  try {
    const user = queryGet("SELECT * FROM users2 WHERE email = ?", [email]);
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).send({ message: "Invalid email or password" });
    }

    const result = queryRun(
      "UPDATE users2 SET last_login = CURRENT_TIMESTAMP WHERE id = ? AND email = ?",
      [user.id, user.email]
    );

    res.send({ res: result, user });
  } catch (error) {
    res.status(400).send(error);
  }
};
