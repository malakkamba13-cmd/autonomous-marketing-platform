// Local development Postgres using embedded-postgres.
// Mirrors DATABASE_URL (amp_user / amp_password / amp_db on :5432) so the
// app and Prisma connect without Docker. Run in the background:
//   node scripts/dev-db.mjs
import EmbeddedPostgres from "embedded-postgres";

const USER = "amp_user";
const PASSWORD = "amp_password";
const PORT = 5432;
const DB = "amp_db";

const pg = new EmbeddedPostgres({
  user: USER,
  password: PASSWORD,
  port: PORT,
  databaseDir: "./.devdb",
  persistent: true,
});

async function main() {
  try {
    await pg.initialise();
    console.log("[dev-db] cluster initialised");
  } catch (e) {
    console.log("[dev-db] initialise skipped (already exists):", e.message);
  }

  await pg.start();
  console.log(`[dev-db] postgres listening on localhost:${PORT}`);

  try {
    await pg.createDatabase(DB);
    console.log(`[dev-db] database '${DB}' created`);
  } catch (e) {
    console.log(`[dev-db] database '${DB}' already exists`);
  }

  console.log("[dev-db] READY — keeping process alive. Ctrl+C to stop.");
  // Keep alive so the spawned postgres child keeps running.
  const keepAlive = setInterval(() => {}, 1 << 30);
  const shutdown = async () => {
    clearInterval(keepAlive);
    try {
      await pg.stop();
    } catch {}
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

main().catch((e) => {
  console.error("[dev-db] FAILED:", e);
  process.exit(1);
});
