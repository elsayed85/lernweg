// Compare and write in a single database statement. Revision zero is create-only.
export function postgresProgress(pool) {
  return {
    async read(learner) {
      const { rows } = await pool.query(
        'SELECT revision, progress FROM lernweg_progress WHERE learner_id = $1',
        [learner],
      )
      return rows[0] ?? { revision: 0, progress: null }
    },
    async write(learner, expected, progress) {
      const query =
        expected === 0
          ? 'INSERT INTO lernweg_progress(learner_id, progress, revision) VALUES ($1,$2,1) ON CONFLICT DO NOTHING RETURNING revision,progress'
          : 'UPDATE lernweg_progress SET progress=$2, revision=revision+1, updated_at=now() WHERE learner_id=$1 AND revision=$3 RETURNING revision,progress'
      const values = expected === 0 ? [learner, progress] : [learner, progress, expected]
      const result = await pool.query(query, values)
      return result.rows[0] ?? null
    },
  }
}
