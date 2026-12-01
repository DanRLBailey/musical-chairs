# Musical Chairs

Musical Chairs is a Next.js app backed by a local SQLite database.

## Run on a local server

Use a persistent machine and install the project dependencies:

```bash
npm install
```

By default, the app creates `data/musical-chairs.sqlite` the first time its API
starts. To choose another location, set `SQLITE_DB_PATH` to an absolute path or
a path relative to the project directory.

To initialize the database with records from the supplied MySQL dumps, run:

```bash
npm run db:import -- "C:\path\to\songs2.sql" "C:\path\to\users2.sql"
```

The import replaces the current contents of both tables. Keep the resulting
SQLite file on persistent storage and back it up regularly. SQLite files are
excluded from source control.

Start the app in development with:

```bash
npm run dev
```

For production, build and start the Next.js server:

```bash
npm run build
npm start
```

## Deployment

This SQLite setup is intended for one long-running server with a persistent
local disk. Standard Netlify functions use ephemeral storage, so changes made
to a local SQLite file there are not durable across deployments or function
instances. Use the local server box for a writable SQLite deployment.
