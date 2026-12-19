// Local development Postgres (embedded). Production uses Railway Postgres.
// Usage: npm run db:dev   (keeps running; Ctrl+C to stop)
import EmbeddedPostgres from "embedded-postgres";

const pg = new EmbeddedPostgres({
  databaseDir: "./.pgdata",
  user: "bt",
  password: "bt-local-dev",
  port: 5433,
  persistent: true,
});

const fresh = !(await import("node:fs")).existsSync("./.pgdata/PG_VERSION");
if (fresh) await pg.initialise();
await pg.start();
if (fresh) await pg.createDatabase("builders_terminal");
console.log("Local Postgres running on port 5433 (database builders_terminal). Ctrl+C to stop.");
const stop = async () => { await pg.stop(); process.exit(0); };
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
