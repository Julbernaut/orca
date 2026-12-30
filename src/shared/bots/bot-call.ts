export type BotCallRequest = { name: string; mascot?: string; color?: string }

export type BotCallApi = { open: (request: BotCallRequest) => Promise<void> }
