import { card, leaderboard, leaderboardNameKey, rankedResults } from './public-pages.mjs'
import { createServer } from 'node:http'
import { appendFileSync, mkdirSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('.', import.meta.url))
const base = '/'
const dataFile = resolve(process.env.RESULTS_FILE || resolve(root, 'data/results.jsonl'))
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
const records = new Map()
const players = new Map()
const hiddenResultIds = readHiddenResultIds()
const wrongProductPenalty = 200
// Upper bound from the arrival schedule and the largest group at each wave.
const maxOrdersPerShift = 226
const page = readFileSync(resolve(root, 'index.html'))
const kinoplanLogo = readFileSync(resolve(root, 'src/kinoplan-logo.svg'))
const images = new Map([
  ['/preview.jpg', 'image/jpeg'],
  ['/lobby.webp', 'image/webp'],
  ['/lobby-mobile.webp', 'image/webp']
].map(([path, type]) => [path, { type, data: readFileSync(resolve(root, path.slice(1))) }]))

mkdirSync(dirname(dataFile), { recursive: true, mode: 0o700 })
appendFileSync(dataFile, '', { mode: 0o600 })
for (const line of readFileSync(dataFile, 'utf8').split('\n')) {
  if (!line.trim()) continue
  const record = JSON.parse(line)
  remember(record)
}

function readHiddenResultIds() {
  try {
    const ids = JSON.parse(readFileSync(dataFile + '.leaderboard-hidden.json', 'utf8'))
    if (!Array.isArray(ids) || !ids.every(validId)) {
      throw new Error('Expected an array of result IDs in the leaderboard exclusion file')
    }
    return new Set(ids)
  } catch (error) {
    if (error.code === 'ENOENT') return new Set()
    throw error
  }
}

function publicRanking() {
  return rankedResults([...records.values()].filter(record => !hiddenResultIds.has(record.id)))
}

function remember(record) {
  records.set(record.id, record)
  if (!record.deviceId || !record.name) return
  const player = players.get(record.deviceId)
  if (player) player.bestScore = Math.max(player.bestScore, record.score)
  else players.set(record.deviceId, { name: record.name, bestScore: record.score })
}

function validId(value) {
  return typeof value === 'string' && value.length === 36 && uuid.test(value)
}

function send(res, status, contentType, body, cache = 'no-store') {
  res.writeHead(status, {
    'Content-Type': contentType,
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': cache
  })
  res.end(body)
}

function json(res, status, body) {
  send(res, status, 'application/json; charset=utf-8', JSON.stringify(body))
}

function integer(value, min, max) {
  return Number.isInteger(value) && value >= min && value <= max
}

async function save(req, res) {
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') {
    return json(res, 415, { error: 'expected_json' })
  }
  const chunks = []
  let length = 0
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    length += chunk.length
    if (length > 1024) {
      req.resume()
      return json(res, 413, { error: 'body_too_large' })
    }
    chunks.push(chunk)
  }

  let data
  try {
    data = JSON.parse(Buffer.concat(chunks).toString('utf8'))
  } catch {
    return json(res, 400, { error: 'bad_json' })
  }
  const mistakes = data?.mistakes ?? 0
  if (!data || !validId(data.id) || !integer(data.count, 0, maxOrdersPerShift) ||
      !integer(data.best, data.count ? 1 : 0, data.count) || !integer(mistakes, 0, 36000) ||
      !Number.isInteger(data.score)) {
    return json(res, 400, { error: 'invalid_result' })
  }

  const { id, score, count, best } = data
  const deviceId = data.deviceId ?? ''
  if (deviceId !== '' && !validId(deviceId)) return json(res, 400, { error: 'invalid_device' })
  if (data.name != null && typeof data.name !== 'string') return json(res, 400, { error: 'invalid_name' })

  const requestedName = (data.name || '').normalize('NFC').trim().replace(/\s+/g, ' ')
  const previous = records.get(id)
  if (previous) {
    if (previous.score !== score || previous.count !== count || previous.best !== best ||
        (previous.mistakes ?? 0) !== mistakes || (previous.deviceId || '') !== deviceId) {
      return json(res, 409, { error: 'id_conflict' })
    }
    return json(res, 200, { path: base + 'result/' + id, player: players.get(deviceId) ?? null })
  }

  // Apply current scoring only to new IDs so older cards can still be retried.
  const earned = score + wrongProductPenalty * mistakes
  if (earned % 10 || !integer(earned, 560 * count, 2300 * count)) {
    return json(res, 400, { error: 'invalid_result' })
  }

  const player = players.get(deviceId)
  const name = player?.name ?? requestedName
  if (!name) return json(res, 400, { error: 'name_required' })
  if (name.length > 24 || !/[\p{L}\p{N}]/u.test(name) || !/^[\p{L}\p{M}\p{N} ._'’\-]+$/u.test(name)) {
    return json(res, 400, { error: 'invalid_name' })
  }
  if (!deviceId) return json(res, 400, { error: 'device_required' })
  if (!player) {
    const nameKey = leaderboardNameKey(name)
    if (rankedResults(records.values()).some(record => leaderboardNameKey(record.name) === nameKey)) {
      return json(res, 409, { error: 'name_taken' })
    }
  }

  const record = {
    id, score, count, best, mistakes, deviceId, name,
    version: 4, savedAt: new Date().toISOString()
  }
  appendFileSync(dataFile, JSON.stringify(record) + '\n', { encoding: 'utf8', mode: 0o600, flush: true })
  remember(record)
  return json(res, 201, { path: base + 'result/' + id, player: players.get(deviceId) ?? null })
}

const server = createServer({ requestTimeout: 15000 }, async (req, res) => {
  try {
    const path = new URL(req.url, 'http://localhost').pathname
    if (req.method === 'POST' && path === base + 'results') return await save(req, res)
    if (req.method === 'GET') {
      if (path === base || path === base + 'index.html') return send(res, 200, 'text/html; charset=utf-8', page)
      if (path === base + 'kinoplan-logo.svg') return send(res, 200, 'image/svg+xml', kinoplanLogo, 'public, max-age=3600')
      const image = images.get(path)
      if (image) return send(res, 200, image.type, image.data, 'public, max-age=3600')
      if (path === base + 'player') {
        const id = req.headers['x-player-id']
        return json(res, 200, { player: validId(id) ? players.get(id) ?? null : null })
      }
      if (path === base + 'leaderboard/me') {
        const deviceId = req.headers['x-player-id']
        const record = validId(deviceId) && players.has(deviceId)
          ? publicRanking().find(item => item.deviceId === deviceId)
          : undefined
        return json(res, 200, record ? { resultId: record.id, name: record.name } : { resultId: null })
      }
      if (path === base + 'leaderboard') return send(res, 200, 'text/html; charset=utf-8', leaderboard(publicRanking()))
      if (path.startsWith(base + 'result/')) {
        const [id, resource, ...extra] = path.slice((base + 'result/').length).split('/')
        const record = extra.length ? undefined : records.get(id)
        if (resource === 'owner') {
          if (!record) return json(res, 404, { error: 'not_found' })
          const deviceId = req.headers['x-player-id']
          if (!validId(deviceId) || record.deviceId !== deviceId) return json(res, 403, { error: 'not_owner' })
          res.writeHead(204, { 'Cache-Control': 'no-store' })
          return res.end()
        }
        const visibleRecord = resource === undefined ? record : undefined
        return send(res, visibleRecord ? 200 : 404, 'text/html; charset=utf-8', card(visibleRecord))
      }
    }
    return json(res, 404, { error: 'not_found' })
  } catch (error) {
    console.error(error.message)
    if (!res.headersSent) json(res, 500, { error: 'save_unavailable' })
  }
})

server.listen(Number(process.env.PORT || 8080), process.env.HOST || '127.0.0.1', () => {
  console.log('Popcorn Motor listens on port ' + server.address().port + ' at ' + base)
})
