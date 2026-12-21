// server.js - HostAfrica Node.js / cPanel / PM2 Application Entrypoint
import { createServer } from 'node:http'
import { parse } from 'node:url'
import next from 'next'

const dev = process.env.NODE_ENV !== 'production'
const port = parseInt(process.env.PORT || '3000', 10)
const hostname = process.env.HOST || '0.0.0.0'

const app = next({ dev, hostname, port })
const handle = app.getRequestHandler()

app.prepare().then(() => {
  createServer(async (req, res) => {
    try {
      const parsedUrl = parse(req.url || '/', true)
      await handle(req, res, parsedUrl)
    } catch (err) {
      console.error('HostAfrica server request error:', err)
      res.statusCode = 500
      res.end('Internal Server Error')
    }
  }).listen(port, () => {
    console.log(`> BHT Hardware live on port ${port} (HostAfrica Node.js)`)
  })
}).catch((err) => {
  console.error('HostAfrica server startup failed:', err)
  process.exit(1)
})
