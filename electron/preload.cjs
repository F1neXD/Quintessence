const { contextBridge } = require('electron')

contextBridge.exposeInMainWorld('quintessenceDesktop', {
  platform: process.platform,
  isDesktop: true,
})
