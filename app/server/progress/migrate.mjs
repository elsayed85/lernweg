import { readFile } from 'node:fs/promises'
import { createPool } from './database.mjs'

const url = process.env.LERNWEG_DATABASE_URL
if (!url) throw Error('Set LERNWEG_DATABASE_URL before migrating')
const pool = createPool(url)
try {
  await pool.query(await readFile(new URL('./001_progress.sql', import.meta.url), 'utf8'))
} finally {
  await pool.end()
}
