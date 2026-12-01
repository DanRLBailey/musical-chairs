import fs from "node:fs";
import db, { queryRun } from "../src/lib/db.mjs";

const [songsDumpPath, usersDumpPath] = process.argv.slice(2);

if (!songsDumpPath || !usersDumpPath) {
  console.error(
    "Usage: npm run db:import -- <songs2.sql path> <users2.sql path>"
  );
  process.exit(1);
}

function readMysqlString(input, position) {
  let value = "";
  let index = position + 1;

  while (index < input.length) {
    const character = input[index];

    if (character === "\\") {
      index += 1;
      if (index >= input.length) {
        throw new Error("Unexpected end of MySQL string escape.");
      }

      const escapedCharacter = input[index];
      const escapes = {
        "0": "\0",
        b: "\b",
        n: "\n",
        r: "\r",
        t: "\t",
        Z: "\x1a",
        "\\": "\\",
        "'": "'",
        '"': '"',
      };

      value += Object.prototype.hasOwnProperty.call(escapes, escapedCharacter)
        ? escapes[escapedCharacter]
        : escapedCharacter;
      index += 1;
      continue;
    }

    if (character === "'") {
      if (input[index + 1] === "'") {
        value += "'";
        index += 2;
        continue;
      }

      return { value, position: index + 1 };
    }

    value += character;
    index += 1;
  }

  throw new Error("Unterminated string in MySQL dump.");
}

function readMysqlValue(input, position) {
  while (/\s/.test(input[position] || "")) {
    position += 1;
  }

  if (input[position] === "'") {
    return readMysqlString(input, position);
  }

  const start = position;
  while (position < input.length && input[position] !== "," && input[position] !== ")") {
    position += 1;
  }

  const token = input.slice(start, position).trim();
  if (!token) {
    throw new Error("Empty value in MySQL dump.");
  }
  if (token.toUpperCase() === "NULL") {
    return { value: null, position };
  }

  const numericValue = Number(token);
  return {
    value: Number.isFinite(numericValue) ? numericValue : token,
    position,
  };
}

function parseMysqlInsert(dump, tableName, expectedColumnCount) {
  const marker = `INSERT INTO \`${tableName}\` VALUES`;
  const insertPosition = dump.indexOf(marker);
  if (insertPosition < 0) {
    throw new Error(`No INSERT statement for ${tableName} found.`);
  }

  let position = insertPosition + marker.length;
  const rows = [];

  while (position < dump.length) {
    while (/\s/.test(dump[position] || "")) {
      position += 1;
    }
    if (dump[position] !== "(") {
      break;
    }

    position += 1;
    const row = [];

    while (position < dump.length) {
      const result = readMysqlValue(dump, position);
      row.push(result.value);
      position = result.position;

      while (/\s/.test(dump[position] || "")) {
        position += 1;
      }

      if (dump[position] === ",") {
        position += 1;
        continue;
      }
      if (dump[position] === ")") {
        position += 1;
        break;
      }
      throw new Error(`Unexpected character parsing ${tableName} row.`);
    }

    if (row.length !== expectedColumnCount) {
      throw new Error(
        `Expected ${expectedColumnCount} columns in ${tableName}, got ${row.length}.`
      );
    }
    rows.push(row);

    while (/\s/.test(dump[position] || "")) {
      position += 1;
    }
    if (dump[position] === ",") {
      position += 1;
      continue;
    }
    if (dump[position] === ";") {
      break;
    }
    throw new Error(`Unexpected end of ${tableName} INSERT statement.`);
  }

  if (rows.length === 0) {
    throw new Error(`No rows found for ${tableName}.`);
  }

  return rows;
}

const songs = parseMysqlInsert(
  fs.readFileSync(songsDumpPath, "utf8"),
  "songs2",
  19
);
const users = parseMysqlInsert(
  fs.readFileSync(usersDumpPath, "utf8"),
  "users2",
  9
);

const songInsert = db.prepare(`
  INSERT INTO songs2 (
    id, name, artist, slug, lines, link, capo, "key", tuning, duration,
    difficulty, created_at, last_updated, user_id, deleted, tabs, instrument,
    status, access
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);
const userInsert = db.prepare(`
  INSERT INTO users2 (
    id, created_at, email, password, last_login, permission_level,
    display_name, user_name, saved
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

db.transaction(() => {
  queryRun("DELETE FROM songs2");
  queryRun("DELETE FROM users2");

  for (const song of songs) {
    songInsert.run(...song);
  }
  for (const user of users) {
    userInsert.run(...user);
  }
})();

console.log(`Imported ${songs.length} songs and ${users.length} users.`);
db.close();
