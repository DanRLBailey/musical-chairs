import { parseRequestBody, queryGet } from "@/lib/db.mjs";

export default async (req, res) => {
  const body = parseRequestBody(req.body);
  const email = body["email"];
  const username = body["username"];

  try {
    const existingUser = queryGet(
      "SELECT * FROM users2 WHERE email = ? OR user_name = ?",
      [email, username]
    );

    if (!existingUser) {
      return res
        .status(404)
        .send({ userExists: false, message: "User does not exist" });
    }

    res.status(200).send({ userExists: true, user: existingUser });
  } catch (error) {
    res.status(400).send(error);
  }
};
