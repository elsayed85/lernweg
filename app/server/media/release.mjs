import http from 'node:http'
import { realpath, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { buffer } from 'node:stream/consumers'

// Only repository-defined index names and validated lesson IDs reach these readers.
// Large media always takes the streaming route in the gateway.
export function releaseReader(root, origin) {
  if (!origin)
    return async (path) => {
      const file = join(root, path)
      if ((await realpath(file)) !== file) throw Error('Unexpected release symlink')
      return readFile(file)
    }
  return (path) =>
    new Promise((resolve, reject) => {
      const request = http.get({ ...origin.options, path }, (response) => {
        if (response.statusCode !== 200) {
          response.resume()
          return reject(Error('Course file unavailable'))
        }
        resolve(buffer(response))
      })
      request.setTimeout(30000, () => request.destroy())
      request.on('error', reject)
    })
}
