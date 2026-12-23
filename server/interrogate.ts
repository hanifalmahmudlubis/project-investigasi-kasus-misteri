import Anthropic from '@anthropic-ai/sdk'
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod'
import { z } from 'zod'
import type { Case, Suspect } from '../shared/types.ts'
import { openTopics, type SpokenReply } from '../shared/engine.ts'
import { buildSystem, NO_TOPIC } from './prompt.ts'

/** Dibaca saat dipakai, karena .env baru dimuat setelah modul ini diimpor. */
export const model = () => process.env.CLAUDE_MODEL || 'claude-opus-5-6'

export interface Turn {
  from: 'pemain' | 'tersangka'
  text: string
}

export type Interrogator = (c: Case, s: Suspect, clues: string[], shown: string[], history: Turn[], question: string) => Promise<SpokenReply>

let client: Anthropic | undefined

/** Meminta Claude menjawab sebagai tersangka. Melempar galat bila jawabannya tidak bisa dipakai. */
export const askClaude: Interrogator = async (c, suspect, clues, shown, history, question) => {
  client ??= new Anthropic({ timeout: 20_000, maxRetries: 0 })
  const ids = openTopics(suspect, clues).map((t) => t.id)
  const Reply = z.object({
    topicId: z.enum([NO_TOPIC, ...ids]),
    reply: z.string(),
    emotion: z.enum(['tenang', 'gugup', 'marah', 'sedih', 'kaget']),
  })

  const response = await client.beta.messages.parse({
    model: model(),
    max_tokens: 4000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    system: buildSystem(c, suspect, clues, shown),
    messages: [
      ...history.map((h) => ({ role: h.from === 'pemain' ? ('user' as const) : ('assistant' as const), content: h.text })),
      { role: 'user' as const, content: question },
    ],
    output_config: { effort: 'low', format: betaZodOutputFormat(Reply) },
  })

  if (response.stop_reason !== 'end_turn') throw new Error(`jawaban tidak bisa dipakai: ${response.stop_reason}`)
  const out = Reply.parse(response.parsed_output)
  if (!out.reply.trim()) throw new Error('jawaban kosong')
  return { topicId: out.topicId === NO_TOPIC ? null : out.topicId, reply: out.reply.trim(), emotion: out.emotion }
}
