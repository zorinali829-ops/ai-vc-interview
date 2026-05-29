export const INTERVIEW_CONFIG = {
  MAX_EXCHANGES: 12,
  SILENCE_TIMEOUT_MS: 2200,
  MIN_WORDS_FOR_ANSWER: 5,  // Minimum Chinese characters to trigger a response
  AI_TIMEOUT_MS: 30000,
  MAX_RETRIES: 2,
  RETRY_DELAY_MS: 1000,
} as const;