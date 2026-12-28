function readPort(env) {
  const raw = env.PORT
  const port = Number(raw)
  if (!/^\d+$/.test(raw ?? '') || port < 1 || port > 65535) {
    throw new Error('PORT must be set to an integer between 1 and 65535')
  }
  return port
}

module.exports = { readPort }
