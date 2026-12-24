/**
 * The Claude model every AI route uses. Set AI_MODEL on the server to change
 * it without a code change.
 */
export const AI_MODEL = process.env.AI_MODEL || 'claude-sonnet-4-6'
