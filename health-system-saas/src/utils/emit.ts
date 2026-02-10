export type EmitPayload = {
  topic: string
  data: unknown
  messageGroupId?: string
}

export type EmitFn = (event: EmitPayload) => Promise<void>

export function emitEvent(emit: unknown, event: EmitPayload) {
  return (emit as EmitFn)(event)
}
