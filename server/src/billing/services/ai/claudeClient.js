import Anthropic from '@anthropic-ai/sdk';

const apiKey = process.env.ANTHROPIC_API_KEY;
const model = process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-6';

// When no API key is configured, AI services fall back to their stub
// implementations so the app runs end-to-end without Claude access.
export const isAiEnabled = Boolean(apiKey);

const client = isAiEnabled ? new Anthropic({ apiKey }) : null;

/**
 * Send a single-turn prompt to Claude and return the text response.
 * @param {object} params
 * @param {string} [params.system]
 * @param {string} params.prompt
 * @param {number} [params.maxTokens=512]
 */
export async function complete({ system, prompt, maxTokens = 512 }) {
  if (!client) {
    throw new Error('AI client not configured - ANTHROPIC_API_KEY is not set');
  }

  const response = await client.messages.create({
    model,
    max_tokens: maxTokens,
    ...(system ? { system } : {}),
    messages: [{ role: 'user', content: prompt }],
  });

  return response.content
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('\n')
    .trim();
}
