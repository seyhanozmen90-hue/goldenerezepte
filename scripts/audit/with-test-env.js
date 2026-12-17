// Runs a command against the isolated "test" Postgres schema (same Supabase DB, separate schema).
// Usage: node scripts/audit/with-test-env.js <cmd> [args...]
const { spawnSync } = require("child_process");
const env = { ...process.env, ...require("./.test-env.json") };
const r = spawnSync(process.argv[2], process.argv.slice(3), { stdio: "inherit", env, shell: true });
process.exit(r.status ?? 1);
