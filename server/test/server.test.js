const test = require('node:test')
const assert = require('node:assert/strict')
const { spawnSync } = require('node:child_process')
const { once } = require('node:events')
const os = require('node:os')
const path = require('node:path')

const { createApp } = require('../src/app')
const { readPort } = require('../src/config')

test('readPort accepts ports in range', () => {
  assert.equal(readPort({ PORT: '1' }), 1)
  assert.equal(readPort({ PORT: '65535' }), 65535)
})

test('readPort rejects missing or invalid values', () => {
  for (const PORT of [undefined, '', '0', '65536', '-1', '3.5', '1e3', ' 80', 'abc']) {
    assert.throws(() => readPort({ PORT }), /PORT must be set/, `PORT=${PORT}`)
  }
})

test('app answers 404 for unknown paths without advertising Express', async (t) => {
  const server = createApp().listen(0)
  t.after(() => server.close())
  await once(server, 'listening')

  const response = await fetch(`http://127.0.0.1:${server.address().port}/missing`)

  assert.equal(response.status, 404)
  assert.equal(response.headers.get('x-powered-by'), null)
})

test('entry point exits with an error when PORT is unset', () => {
  const env = { ...process.env }
  delete env.PORT

  // Run outside the repository so a developer's .env cannot supply PORT.
  const result = spawnSync(process.execPath, [path.join(__dirname, '../src/index.js')], {
    cwd: os.tmpdir(),
    env,
    encoding: 'utf8',
    timeout: 10000,
  })

  assert.equal(result.status, 1)
  assert.match(result.stderr, /PORT must be set/)
})
