'use strict'

import { app, protocol, BrowserWindow, ipcMain } from 'electron'
import { createProtocol } from 'vue-cli-plugin-electron-builder/lib'
import installExtension, { VUEJS_DEVTOOLS } from 'electron-devtools-installer'
const isDevelopment = process.env.NODE_ENV !== 'production'


//google credentials
//google app API key: AIzaSyDkaPGYJUM_nkQU-8wULe3I_9N9coQpWRw
//ID: 928322545521-qfej4l500lil2t37ro00edoeva687r5d.apps.googleusercontent.com
//key: UX-Pl1faEvKdAwNPjgL1s_lu

const { dialog } = require('electron')
var authWin = null
var authReloadAvailable = false

import { authService } from '@/services'


// Scheme must be registered before the app is ready
protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { secure: true, supportFetchAPI: true, standard: true } }
])


ipcMain.on( "setUserProfile", ( event, userProfileValue ) => {
  global.userProfile = userProfileValue;
} );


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
      nodeIntegrationInWorker: true, // <---  for web workers
      enableRemoteModule: true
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

  destroyAuthWin()

  // Create the browser window.
  authWin = new BrowserWindow({
    width: 600,
    height: 600,
    webPreferences: {
      nodeIntegration: false,
      enableRemoteModule: false
    }
  })
 
  authWin.loadURL(authService.getAuthenticationURL())
  
  // const {
  //   session: { webRequest }
  // } = authWin.webContents

  const filter = {
    urls: ['file:///callback*']
  }

 authWin.webContents.session.webRequest.onBeforeRequest(filter, async ({ url }) => {
    console.log(')))))))')
    console.log('before request ', url)
    
    const result = await authService.loadTokens(url).catch((e) => {
      console.error('got error: ', e.message)
    })
    
    if(result === 'ok'){
      createAppWindow()
      return destroyAuthWin() 
    }
    //const thisWindow = BrowserWindow.getFocusedWindow()
    //thisWindow.reload()
    authWin.reload()
    //authWin.loadURL(authService.getAuthenticationURL())
  })

  // authWin.webContents.on('did-fail-load', () => {
  //   authWin.
  //   authWin.loadURL(authService.getAuthenticationURL())
  // });

  // webRequest.onBeforeRequest(filter, async (details, callback) => {
    
  //   const { url } = details;
      
  //   const result = await authService.loadTokens(url).catch((e) => {
  //       console.error('got error: ', e.message)
  //   })

  //   if(result === 'ok'){
  //     console.log('result ok')
  //     createAppWindow()
  //     return destroyAuthWin() 
  //   }
    
  //   authWin.reload()
  // });
    
  // webRequest.onErrorOccurred((details) => {
  //   console.log('error occurred on request');
  // })


  authWin.on('authenticated', () => {
    console.log('---__Authenticated __----')
    createAppWindow()
    destroyAuthWin()
  })



  authWin.on('closed', () => {
    console.log('auth window closed')
    authWin = null
   // app.quit()
  })

}







function destroyAuthWin () {
  
  if (!authWin) return
  authWin.close()
  authWin = null
}



function timestampToDate(timestamp){
  return new Date(timestamp * 1000).toISOString().slice(0, 19).replace('T', ' ');
}




async function createWindow() {
 
  try {
    //let profile = await authService.getProfile()//await authService.refreshTokens()

console.log('---__----')
console.log(global.userProfile)
//console.log(profile)
    //const timeStampNow = Math.floor((+(new Date())/1000))
    const offlineLoginSuccess = await authService.offlineLogin()
console.log('offline login ', offlineLoginSuccess)

    if( offlineLoginSuccess ){
      createAppWindow()
    }else{
      createAuthWindow()
    }

    return
    //console.log('profile ->', profile)
    //console.log('isued at ', timestampToDate(profile.iat))
    //console.log('valid until ', timestampToDate(profile.exp))
    //let timeStampNow = Math.floor((+(new Date())/1000))
    //let timeLeft = profile.exp - timeStampNow;
    //const daysLeft = Math.floor(timeLeft/(3600*24))
    //console.log(daysLeft, daysLeft>0?' days to go':' from expiry date')

    // mainWindow = createAppWindow()
  } catch (err) {
    console.log('ohohoh', err)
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
  console.log('recreating window')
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
