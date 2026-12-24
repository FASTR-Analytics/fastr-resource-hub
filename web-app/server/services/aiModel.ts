import Anthropic from '@anthropic-ai/sdk'

/**
 * The Claude model every AI route uses. Set AI_MODEL on the server to change
 * it without a code change.
 */
export const AI_MODEL = process.env.AI_MODEL || 'claude-opus-5-5'

export type AskParams = Omit<
  Anthropic.Beta.MessageCreateParamsNonStreaming,
  'model' | 'betas' | 'fallbacks' | 'output_config'
>

/** Thrown when the model declines a request (stop_reason "refusal"). */
export class AIDeclinedError extends Error {
  constructor() {
    super('The AI declined this request. Try rewording it.')
    this.name = 'AIDeclinedError'
  }
}

/**
 * One Messages request. If the model declines on policy grounds, the API
 * retries on Anthropic's default fallback model inside the same call
 * (server-side fallback, beta); a request the whole chain declines throws
 * AIDeclinedError.
 */
export async function askClaude(
  client: Anthropic,
  params: AskParams,
  effort: 'low' | 'medium' | 'high' = 'medium',
): Promise<Anthropic.Beta.BetaMessage> {
  const response = await client.beta.messages.create({
    ...params,
    model: AI_MODEL,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort },
  })
  if (response.stop_reason === 'refusal') throw new AIDeclinedError()
  return response
}
