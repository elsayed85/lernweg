// Keep full document text on the server. Return just the first matching page per file.
export function searchHandler(read) {
  let pending
  const normalize = (text) =>
    text
      .normalize('NFC')
      .toLowerCase()
      .replace(/[\u064b-\u065f]/g, '')
  async function build() {
    const raw = await read('/content/document-text.json')
    return Object.entries(JSON.parse(raw.toString())).map(([id, pages]) => [
      id,
      pages.map((text) => normalize(text || '')),
    ])
  }
  return async (req, res) => {
    const term = normalize(new URL(req.url, 'http://localhost').searchParams.get('q')?.trim() ?? '')
    if (term.length < 2 || term.length > 120) return res.writeHead(400).end()
    try {
      pending ??= build().catch((error) => {
        pending = undefined
        throw error
      })
      const words = term.split(/\s+/)
      const result = {}
      for (const [id, pages] of await pending) {
        const index = pages.findIndex((text) => words.every((word) => text.includes(word)))
        if (index >= 0) result[id] = index + 1
      }
      res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(result))
    } catch {
      res.writeHead(503).end()
    }
  }
}
