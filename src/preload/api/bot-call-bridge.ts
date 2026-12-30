import { ipcRenderer } from 'electron'
import type { BotCallApi } from '../../shared/bots/bot-call'

export const botCallApi: BotCallApi = {
  open: (request) => ipcRenderer.invoke('botCall:open', request)
}
