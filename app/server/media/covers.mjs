import sharp from 'sharp'

// The immutable release contains 24 numbered lessons per course. Limit cache
// entries to these IDs and evict a failed request so the next view can retry.
const validId = /^a[12]-(0[1-9]|1[0-9]|2[0-4])$/
export function coverHandler(read) {
  const images = new Map()
  async function encode(id) {
    const bytes = await read('/public/covers/' + id + '.jpg')
    return sharp(bytes)
      .resize({ width: 780, withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer()
  }
  function thumbnail(id) {
    if (!images.has(id))
      images.set(
        id,
        encode(id).catch((error) => {
          images.delete(id)
          throw error
        }),
      )
    return images.get(id)
  }
  void Promise.allSettled(['a1-01', 'a1-02'].map(thumbnail))
  return async (req, res, id) => {
    if (!validId.test(id)) return res.writeHead(404).end()
    try {
      const data = await thumbnail(id)
      res.writeHead(200, { 'Content-Type': 'image/webp', 'Content-Length': data.length })
      res.end(req.method === 'HEAD' ? undefined : data)
    } catch {
      res.writeHead(503).end()
    }
  }
}
