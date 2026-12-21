import { spawn } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { createRequire } from 'node:module'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const require = createRequire(import.meta.url)
const nextCLI = require.resolve('next/dist/bin/next')
const port = process.env.PORT || '3000'
const hostname = process.env.HOST || '0.0.0.0'
const nodeOptions = [process.env.NODE_OPTIONS, '--no-deprecation'].filter(Boolean).join(' ')

const envPath = path.resolve(process.cwd(), '.env.local')
let envContents = existsSync(envPath) ? readFileSync(envPath, 'utf8') : ''
let payloadSecret = envContents.match(/^\s*PAYLOAD_SECRET\s*=\s*(.*)\s*$/m)?.[1]

if (!payloadSecret) {
  payloadSecret = randomBytes(48).toString('base64url')
  envContents += `${envContents && !envContents.endsWith('\n') ? '\n' : ''}PAYLOAD_SECRET=${payloadSecret}\n`
  writeFileSync(envPath, envContents, { flag: 'w' })
}

const server = spawn(process.execPath, [nextCLI, 'dev', '--port', port, '--hostname', hostname], {
  env: {
    ...process.env,
    PAYLOAD_SECRET: payloadSecret,
    NODE_OPTIONS: nodeOptions,
  },
  stdio: 'inherit',
})

server.on('error', (error) => {
  console.error('Could not start the Next.js development server:', error.message)
  process.exitCode = 1
})

server.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal)
  } else {
    process.exitCode = code ?? 1
  }
})
