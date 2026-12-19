import pg from 'pg'

export function createPool(connectionString) {
  const pool = new pg.Pool({
    connectionString,
    max: 4,
    connectionTimeoutMillis: 5000,
    statement_timeout: 5000,
  })
  pool.on('error', () => console.error('Lost progress database connection'))
  return pool
}
