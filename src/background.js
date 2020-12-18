'use strict'

import { app, protocol, BrowserWindow } from 'electron'
import { createProtocol } from 'vue-cli-plugin-electron-builder/lib'
import installExtension, { VUEJS_DEVTOOLS } from 'electron-devtools-installer'
const isDevelopment = process.env.NODE_ENV !== 'production'


const { dialog } = require('electron')

import { authService } from '@/services'

let authWin = null;
let mainWindow = null;


// Scheme must be registered before the app is ready
protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { secure: true, supportFetchAPI: true, standard: true } }
])





async function createAppWindow () {
console.log('create app window')
  // Create the browser window.
  const win = new BrowserWindow({
    width: 1200,
    height: 600,
    useContentSize: true,
    webPreferences: {
      // Use pluginOptions.nodeIntegration, leave this alone
      // See nklayman.github.io/vue-cli-plugin-electron-builder/guide/security.html#node-integration for more info
      //nodeIntegration: process.env.ELECTRON_NODE_INTEGRATION
      nodeIntegration: true, // <--- flag
      nodeIntegrationInWorker: true // <---  for web workers
    }
  })

  if (process.env.WEBPACK_DEV_SERVER_URL) {
    // Load the url of the dev server if in development mode
    await win.loadURL(process.env.WEBPACK_DEV_SERVER_URL)
    if (!process.env.IS_TEST) win.webContents.openDevTools()
  } else {
    createProtocol('app')
    // Load the index.html when not in development
    win.loadURL('app://./index.html')
  }


}









async function createAuthWindow () {
return;
  destroyAuthWin()

  // Create the browser window.
  authWin = new BrowserWindow({
    width: 600,
    height: 600,
    webPreferences: {
      nodeIntegration: false
    }
  })
  
  authWin.loadURL(authService.getAuthenticationURL())
  
  const {
    session: { webRequest }
  } = authWin.webContents
 
  const filter = {
    urls: ['file:///callback*']
  }

  webRequest.onBeforeRequest(filter, async ({ url }) => {
   
    await authService.loadTokens(url)
    console.log( url)
    createAppWindow()
    return destroyAuthWin()
  })

  authWin.on('authenticated', () => {
    destroyAuthWin()
  })

  authWin.on('closed', () => {
    authWin = null
  })
}








function destroyAuthWin () {
  if (!authWin) return
  authWin.close()
  authWin = null
}








async function createWindow() {

  try {
    //await authService.refreshTokens()
    
    mainWindow = createAppWindow()
  } catch (err) {
    console.log(err)
    createAuthWindow()
  }

  
  // // Create the browser window.
  // const win = new BrowserWindow({
  //   width: 800,
  //   height: 600,
  //   webPreferences: {
  //     // Use pluginOptions.nodeIntegration, leave this alone
  //     // See nklayman.github.io/vue-cli-plugin-electron-builder/guide/security.html#node-integration for more info
  //     //nodeIntegration: process.env.ELECTRON_NODE_INTEGRATION
  //     nodeIntegration: true, // <--- flag
  //     nodeIntegrationInWorker: true // <---  for web workers
  //   }
  // })

  // if (process.env.WEBPACK_DEV_SERVER_URL) {
  //   // Load the url of the dev server if in development mode
  //   await win.loadURL(process.env.WEBPACK_DEV_SERVER_URL)
  //   if (!process.env.IS_TEST) win.webContents.openDevTools()
  // } else {
  //   createProtocol('app')
  //   // Load the index.html when not in development
  //   win.loadURL('app://./index.html')
  // }
}

// Quit when all windows are closed.
app.on('window-all-closed', () => {
  // On macOS it is common for applications and their menu bar
  // to stay active until the user quits explicitly with Cmd + Q
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('activate', () => {
  // On macOS it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  if (BrowserWindow.getAllWindows().length === 0) createWindow()
})

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.on('ready', async () => {

  //console.log(dialog.showOpenDialog({ properties: ['openFile', 'multiSelections'] }))

  if (isDevelopment && !process.env.IS_TEST) {
    // Install Vue Devtools
    try {
     
      await installExtension(VUEJS_DEVTOOLS)
    } catch (e) {
      console.error('Vue Devtools failed to install:', e.toString())
    }
  }
 
  createWindow()
})

// Exit cleanly on request from parent process in development mode.
if (isDevelopment) {
  if (process.platform === 'win32') {
    process.on('message', (data) => {
      if (data === 'graceful-exit') {
        app.quit()
      }
    })
  } else {
    process.on('SIGTERM', () => {
      app.quit()
    })
  }
}
