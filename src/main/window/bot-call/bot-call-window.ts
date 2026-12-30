import { BrowserWindow } from 'electron'
import type { BotCallRequest } from '../../../shared/bots/bot-call'

// The call screen and the OpenAI key live in the local voice app; this window only shows it.
const VOICE_APP = process.env.ORCA_VOICE_APP_URL || 'http://localhost:4517'

let callWindow: BrowserWindow | null = null

export async function openBotCallWindow({ name, mascot, color }: BotCallRequest): Promise<void> {
  // One call at a time: closing the old window hangs it up.
  callWindow?.destroy()
  const window = new BrowserWindow({
    width: 380,
    height: 560,
    title: `Call with ${name}`,
    autoHideMenuBar: true,
    show: process.env.ORCA_BACKGROUND_LAUNCH !== '1',
    webPreferences: {
      partition: 'persist:bot-call',
      sandbox: true,
      autoplayPolicy: 'no-user-gesture-required'
    }
  })
  callWindow = window
  window.on('closed', () => {
    if (callWindow === window) {
      callWindow = null
    }
  })

  const origin = new URL(VOICE_APP).origin
  const { session } = window.webContents
  const allowed = (permission: string, url: string): boolean =>
    permission === 'media' && url.startsWith(origin)
  session.setPermissionRequestHandler((contents, permission, callback) =>
    callback(allowed(permission, contents.getURL()))
  )
  session.setPermissionCheckHandler((_contents, permission, requestingOrigin) =>
    allowed(permission, requestingOrigin)
  )
  window.webContents.on('will-navigate', (event) => event.preventDefault())
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))

  const query = new URLSearchParams({
    bot: name,
    ...(mascot && { mascot }),
    ...(color && { color })
  })
  try {
    await window.loadURL(`${VOICE_APP}/?${query}`)
  } catch {
    const message = `The voice app is not running at ${VOICE_APP}. Start it, then call again.`
    await window.loadURL(`data:text/plain;charset=utf-8,${encodeURIComponent(message)}`)
  }
}
