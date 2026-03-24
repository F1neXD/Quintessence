import { registerPlugin } from '@capacitor/core'

type BackgroundTaskPlugin = {
  startTask(options: { title: string; text: string }): Promise<{ ok: boolean }>
  updateTask(options: { title: string; text: string }): Promise<{ ok: boolean }>
  stopTask(): Promise<{ ok: boolean }>
}

const backgroundTask = registerPlugin<BackgroundTaskPlugin>('BackgroundTask')

export async function startNativeBackgroundTask(title: string, text: string) {
  try {
    await backgroundTask.startTask({ title, text })
  } catch {
    // no-op on web or when native plugin is unavailable
  }
}

export async function updateNativeBackgroundTask(title: string, text: string) {
  try {
    await backgroundTask.updateTask({ title, text })
  } catch {
    // no-op on web or when native plugin is unavailable
  }
}

export async function stopNativeBackgroundTask() {
  try {
    await backgroundTask.stopTask()
  } catch {
    // no-op on web or when native plugin is unavailable
  }
}
