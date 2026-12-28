require('dotenv').config({ quiet: true })

const { createApp } = require('./app')
const { readPort } = require('./config')

const port = readPort(process.env)

createApp().listen(port, (error) => {
  if (error) {
    throw error
  }
  console.log(`Server listening on port ${port}`)
})
