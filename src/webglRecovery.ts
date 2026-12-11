export type WebGLAttempt = 'initial' | 'lite' | 'failed'

export function nextWebGLAttempt(attempt: WebGLAttempt): WebGLAttempt {
  return attempt === 'initial' ? 'lite' : 'failed'
}
