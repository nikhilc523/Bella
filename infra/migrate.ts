// =============================================================
// Migration Runner
// =============================================================
// This script:
//   1. Connects to MySQL using the credentials from .env
//   2. Creates a special "_migrations" table to track which
//      migrations have already been applied
//   3. Reads all .sql files from infra/migrations/ in order
//   4. Runs any that haven't been applied yet
//   5. Records what it ran so it doesn't run them again
//
// Usage:  npx tsx infra/migrate.ts
// =============================================================

import { createConnection } from 'mysql2/promise';
import { readdir, readFile } from 'fs/promises';
import { join } from 'path';
import { config } from 'dotenv';

// Load environment variables from .env file
config();

async function migrate() {
  // --- Step 1: Connect to MySQL ---
  const connection = await createConnection({
    host: process.env.MYSQL_HOST || 'localhost',
    port: Number(process.env.MYSQL_PORT) || 3306,
    user: process.env.MYSQL_USER || 'ella',
    password: process.env.MYSQL_PASSWORD || 'ella',
    database: process.env.MYSQL_DATABASE || 'ella',
    multipleStatements: true, // allows running multiple SQL statements in one go
  });

  console.log('Connected to MySQL.');

  // --- Step 2: Create the tracking table (if it doesn't exist) ---
  // This table remembers which migration files have already been applied.
  await connection.execute(`
    CREATE TABLE IF NOT EXISTS _migrations (
      id         INT AUTO_INCREMENT PRIMARY KEY,
      filename   VARCHAR(255) NOT NULL UNIQUE,
      applied_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // --- Step 3: Get list of already-applied migrations ---
  const [rows] = await connection.execute('SELECT filename FROM _migrations');
  const applied = new Set((rows as Array<{ filename: string }>).map((r) => r.filename));

  // --- Step 4: Read all .sql files from the migrations folder ---
  const migrationsDir = join(import.meta.dirname, 'migrations');
  const files = (await readdir(migrationsDir))
    .filter((f) => f.endsWith('.sql'))
    .sort(); // sorting ensures 001 runs before 002, etc.

  // --- Step 5: Run new migrations ---
  let count = 0;
  for (const file of files) {
    if (applied.has(file)) {
      console.log(`  skip: ${file} (already applied)`);
      continue;
    }

    const sql = await readFile(join(migrationsDir, file), 'utf-8');
    console.log(`  run:  ${file}`);
    await connection.execute(sql);

    // Record that this migration was applied
    await connection.execute('INSERT INTO _migrations (filename) VALUES (?)', [file]);
    count++;
  }

  if (count === 0) {
    console.log('No new migrations to apply.');
  } else {
    console.log(`Applied ${count} migration(s).`);
  }

  await connection.end();
  console.log('Done.');
}

migrate().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
