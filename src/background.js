'use strict'

import { app, protocol, BrowserWindow, ipcMain, webContents } from 'electron'
import { createProtocol } from 'vue-cli-plugin-electron-builder/lib'
import installExtension, { VUEJS_DEVTOOLS } from 'electron-devtools-installer'
const isDevelopment = process.env.NODE_ENV !== 'production'


//google credentials
//google app API key: AIzaSyDkaPGYJUM_nkQU-8wULe3I_9N9coQpWRw
//ID: 928322545521-qfej4l500lil2t37ro00edoeva687r5d.apps.googleusercontent.com
//key: UX-Pl1faEvKdAwNPjgL1s_lu
const path = require('path')

const { dialog } = require('electron')
var authWin = null
var appWin = null
var authReloadAvailable = false

import { authService } from '@/services'
const fs = require('fs');

var {execFile, spawn} = require("child_process")

var _profile = null



global.userProfile = {
  get() { return _profile },
  set(value) { _profile = value }
}




// Scheme must be registered before the app is ready
protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { secure: true, supportFetchAPI: true, standard: true } }
])






ipcMain.on( "logoutUser", async ( event ) => {
  createLogoutWindow()
  destroyAppWin()
});




ipcMain.handle('convertFolderToNifti', async (event, source, destination, options)=>{
    console.log(options)
    let dmc2niixArgs = [];

    if(options.gzCompress){
        dmc2niixArgs.push('-z', 'y')
    }

    if(options.ignoreLocalizer){
      dmc2niixArgs.push('-i', 'y')
    }

   
    //const sysApp = app.getAppPath()
    //const sysTemp = app.getPath('temp')
    //const sysHome = app.getPath('home') //user's personal folder
    //const sysUserData = app.getPath('userData') //current user's this application folder (right place to store application data ) 
    //const sysAppData = app.getPath('appData') //current user applications folder

    // let temp;
    
    // try {

    //   let t = 0;
    //   while (t<3) {
    //     //generate a temporary folder to store files to convert
    //     let temporaryFolder = Math.random().toString(36).substr(2, 9)
    //     temp = path.join(sysTemp, temporaryFolder)
        
    //     if (!fs.existsSync(temp)){
    //       fs.mkdirSync(temp)
    //       break;
    //     }

    //     t++;
    //   }
    // } catch (error) {
    //   //create folder in user's home folder
    //   temp = path.join(sysTemp, Math.random().toString(36).substr(2, 9))
    //   if (!fs.existsSync(temp)){
    //     fs.mkdirSync(temp)
    //   }
    // }
    
    try {
      if (!fs.existsSync(source)){
        fs.mkdirSync(source)
      }
    } catch (error) {
      //warn user that convertion failed
      return error
    }
    
    try {
      if (!fs.existsSync(destination)){
        fs.mkdirSync(destination)
      }
    } catch (error) {
      //warn user that convertion failed
      return error
    }
      


    let dcm2niixLib = ''

    //check which system we are runnimg this so we can choose the right script of dcm2niix
    if (/^win/i.test(process.platform)) {
      //windows should always return "win32" but in future might return something diferent like win64, winARP, etc.
      dcm2niixLib = 'dcm2nii_win_batch.exe'
    } else if ( process.platform === 'darwin') {
      // macos
      dcm2niixLib = 'dcm2niix_mac'
    }else{
      //linux and other systems
      dcm2niixLib = 'dcm2niix_lnx'
    }
    
    let scriptFullPAth;
    if (isDevelopment) {
      scriptFullPAth =  path.join(__dirname, '..', 'extraResources', dcm2niixLib)
    }else{
      scriptFullPAth =  path.join(process.resourcesPath, 'extraResources', dcm2niixLib)
    }

    
    
    // execFile( scriptFullPAth, ['-z', 'y', '-o', `${temp}`, `${sourceFolderArray}`],  (error, stdout, stderr) =>{
    //   console.log(error)
    //   console.log(stderr)
    //   console.log(stdout)
    // });
  
    //add aditional parameters
    dmc2niixArgs.push('-y','y', '--progress', 'y', '-o', `${destination}`, `${source}`)

    const dcm2niix = spawn(scriptFullPAth, dmc2niixArgs);

    dcm2niix.stdout.on('data', (data) => {
      console.log(`${data}`);
      event.sender.send('convertProgress', `${data}`)
    });
    
    dcm2niix.stderr.on('data', (data) => {
      console.error(`stderr: ${data}`);
    });
    
    dcm2niix.on('close', (code) => {
      console.log(`child process exited with code ${code}`);
    });



  return null
})


ipcMain.handle('convertFilesToNifti', async (event, sourceFilesArray)=>{
  const files = sourceFilesArray
  const temp = app.getAppPath()
  return sourceFilesArray
})



async function createAppWindow () {
  console.log('create app window')
  // Create the browser window.
  appWin = new BrowserWindow({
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
    await appWin.loadURL(process.env.WEBPACK_DEV_SERVER_URL)
    if (!process.env.IS_TEST) appWin.webContents.openDevTools()
  } else {
    createProtocol('app')
    // Load the index.html when not in development
    appWin.loadURL('app://./index.html')
  }



  appWin.on('closed', () => {
    console.log('app window closed')
    appWin = null
  })

}









async function createAuthWindow () {

  destroyAuthWin()

  // Create the browser window.
  authWin = new BrowserWindow({
    width: 350,
    minWidth:300,
    maxWidth: 400,
    height: 600,
    minHeight:550,
    maxHeight: 650,
    webPreferences: {
      nodeIntegration: false,
      enableRemoteModule: false
    }
  })
  
  authWin.setBackgroundColor('#000')
  authWin.loadURL(authService.getAuthenticationURL())
  
  // const {
  //   session: { webRequest }
  // } = authWin.webContents

  const filter = {
    urls: ['file:///callback*']
  }
 
  authWin.webContents.session.webRequest.onBeforeRequest(filter, async ({ url }) => {
    authWin.restore()
   
    const result = await authService.loadTokens(url).catch((e) => {
      console.error('got error: ', e.message)
    })
    
    if(result === 'ok'){
      createAppWindow()
      return destroyAuthWin() 
    } 
    authWin.reload()
  })

  authWin.webContents.on("did-fail-load", function() {
    
    authWin.minimize()
    
    dialog.showMessageBox(null,
      {
        type:'error',
        title: 'Error Authentication',
        message:  'Seems internet connection is not available',
        buttons: ['Quit Application', 'Retry connect'],
        defaultId: 1, // bound to buttons array
        cancelId: 1
      })
    .then(result => {
      if (result.response === 0) {
        destroyAuthWin()
      }else{
        authWin.reload()
      }
      
    });

  });


  authWin.webContents.on("did-stop-loading", function() { //or dom-ready
    authWin.restore()
  });

  authWin.on('authenticated', () => {
    console.log('---__Authenticated __----')
    createAppWindow()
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



function destroyAppWin () {
  if (!appWin) return
  appWin.close()
  appWin = null
}



function timestampToDate(timestamp){
  return new Date(timestamp * 1000).toISOString().slice(0, 19).replace('T', ' ');
}










async function createWindow() {
 
  try {
    //let profile = await authService.getProfile()//await authService.refreshTokens()
   
    //attempt offline authentication with keytar stored credentials, will set global.userProfile
    await authService.offlineLogin()
    const userProfile = global.userProfile.get()

    if( userProfile ){
      createAppWindow()
    }else{
      createLogoutWindow(true) //authWin is opened after logout completed
    }
  
  } catch (err) {
    console.log('ohohoh', err)
    createAuthWindow()
  }
}









function createLogoutWindow(openAuthWin = false) {
  const logoutWindow = new BrowserWindow({
    show: false,
  });

  logoutWindow.loadURL(authService.getLogOutUrl());

  logoutWindow.on('ready-to-show', async () => {
    
    await authService.logout();
    if(openAuthWin){
      createAuthWindow()
    }
    logoutWindow.close();
  });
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
