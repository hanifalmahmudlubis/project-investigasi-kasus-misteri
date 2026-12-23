import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createApp } from './app.ts'
import { askClaude, model } from './interrogate.ts'

if (existsSync('.env')) process.loadEnvFile('.env')

const mode = process.env.AI_MODE || 'auto'
const hasCredential = Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN || process.env.ANTHROPIC_PROFILE)
const aiOn = mode === 'on' || (mode === 'auto' && hasCredential)

const dist = fileURLToPath(new URL('../dist', import.meta.url))
const host = process.env.HOST || '127.0.0.1'
// Mode dev mengunci port lewat argumen supaya cocok dengan proksi Vite.
const portArg = process.argv.find((a) => a.startsWith('--port='))?.slice(7)
const port = Number(portArg ?? process.env.PORT) || 8787

createApp({ ai: aiOn ? askClaude : null, staticDir: existsSync(dist) ? dist : undefined }).listen(port, host, (err?: Error) => {
  if (err) {
    console.error(`Server gagal berjalan di port ${port}: ${err.message}`)
    process.exit(1)
  }
  console.log(`AI Detective di http://${host}:${port} (${aiOn ? `AI aktif, ${model()}` : 'mode naskah, tanpa AI'})`)
})
