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
//const MedImgReader = require('med-img-reader')
//const dicomParser = require('dicom-parser')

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




// function getSeriesInstanceUIDFromFile(filePath){
  
//   const dicomFileAsBuffer = fs.readFileSync(filePath)
//   const dataSet = dicomParser.parseDicom( dicomFileAsBuffer)
   
// }

// function parseByteArray(byteArray){
//        try{
//             var dataSet = dicomParser.parseDicom(byteArray);

//             var sopInstanceUid = dataSet.string('x0020000d');
//             var patientId = dataSet.string('x00100020'); 
//             var otherPatientIds = dataSet.string('x00101002');
//             var rows = dataSet.uint16('x00280010');

//             var referencedImageSequence = dataSet.elements.x00081140;
//             if(referencedImageSequence !== undefined)
//             {
//                 // sequence items can be empty so we need to check that first
//                 if(referencedImageSequence.items.length > 0)
//                 {
//                     // get the first sequence item dataSet
//                     var firstItem= referencedImageSequence.items[0];
//                     var firstItemDataSet = firstItem.dataSet;

//                     // now we can access the elements in the sequence data set just like
//                     // we did above.  In this case we will access the ReferencedSOPClassUID
//                     // (0008,1150):
//                     var referencedSOPClassUID = firstItemDataSet.string('x00081150');
                   
//                 }
//             }

//             if(dataSet.elements.x00200032 !== undefined) {
//                 var imagePositionPatientX = dataSet.floatString('x00200032',0);
//                 var imagePositionPatientY = dataSet.floatString('x00200032',1);
//                 var imagePositionPatientZ = dataSet.floatString('x00200032',2);
                
//             }

//             if(dataSet.elements.x00200032 !== undefined) {
//                 var numValues = dataSet.numStringValues('x00200032');
//                 var text = numValues + " (";
//                 for(var i=0; i < numValues; i++) {
//                     var value = dataSet.floatString('x00200032',i);
//                     text += value + " "
//                 }
//                 text += ")";
//                // console.log('image position patient ', text)
//             }
//         }
//         catch(err)
//         {
//           console.log('error parsing')
//         }
// }









ipcMain.handle('convertFolderToNifti', async (event, source, destination, options)=>{
  /*const {performance} = require('perf_hooks');
  var t0 = performance.now()

  //organize all files found under study -> series -> instance in an object with the file paths to each instance
  const imageIds = {}
  //let i = 0;
  fs.readdirSync( path.join(source)).forEach(file => {
    
    const dicomFileAsBuffer = fs.readFileSync(path.join(source, file))

    try {
      const dataSet = dicomParser.parseDicom( dicomFileAsBuffer, {untilTag: 'x0020000e'})
      
      const instanceID = dataSet.string('x00080018')
      const seriesID = dataSet.string('x0020000d')
      const studyID = dataSet.string('x0020000e')
      
      if(!studyID || !seriesID) return 

      if( !imageIds[studyID]){
        imageIds[studyID] = {}
      }
      
      const thisStudy = imageIds[studyID]

      if( !thisStudy[seriesID]){
        thisStudy[seriesID] = {}
      }

      const thisSeries = thisStudy[seriesID]

      if( !thisSeries[instanceID]){
        thisSeries[instanceID] = {
          filePath: path.join(source, file),
          originalName: file.substr(0, file.lastIndexOf('.')) || file
          //add more meaningful properties if needed
        }
      }
    } catch (error) {
      //console.log(file, ' is not a dicom', error)
    }
    
  });

  for( const studyId of Object.keys(imageIds) ){
    const study = imageIds[studyId]
    
    for( const seriesId of Object.keys(study) ){
      const series =  study[seriesId]


      const tempFolder = path.join(app.getPath("temp"), `_clinity_${Math.random().toString(36).substr(2, 9)}`);
     
      fs.mkdirSync(tempFolder)

      const firstImage = series[ Object.keys(series)[0] ]

      Object.keys(series).forEach( instanceId => {
        fs.copyFileSync( series[instanceId].filePath, path.join(tempFolder, `${instanceId}.dcm` ) )
      })

      

      //copy images to temp folder
      // let allCopies = []
      // Object.keys(series).forEach(
      //   instanceId => {
      //     allCopies.push(
      //       copyFilePromise( series[instanceId].filePath, path.join(tempFolder, `${instanceId}.dcm` ) )
      //     )
      //   }
      // )

      // //wait till all files are copied
      // await Promise.all(allCopies)

        const medImgReader = new MedImgReader();

        medImgReader.SetDirectory(tempFolder);
        medImgReader.ReadDICOMDirectory();

        const medImgWriter = new MedImgReader();
        
        medImgWriter.SetInput(medImgReader.GetOutput());
        medImgWriter.SetFilename( path.join(destination, `${firstImage.originalName}.nii.gz`));
        medImgWriter.WriteImage();
        
        fs.rmdirSync(tempFolder, {recursive: true})
    
      
    }
  }

  var t1 = performance.now()

  console.log('time to execute: ', (t1 - t0), "milliseconds.")

  
return;
*/

  //---------------------------------------------
    let dmc2niixArgs = [];

    if(options.gzCompress){
        dmc2niixArgs.push('-z', 'y')
    }

    if(options.ignoreLocalizer){
      dmc2niixArgs.push('-i', 'y')
    }

   
    
    try {
      if (!fs.existsSync(source)){
        fs.mkdirSync(source)
      }
    } catch (error) {
      //warn user that convertion failed
      console.log('failed to create source folder')
      return error
    }
    
    try {
      if (!fs.existsSync(destination)){
        fs.mkdirSync(destination)
      }
    } catch (error) {
      //warn user that convertion failed
      console.log('failed to create destination folder')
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
  //console.log('create app window')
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
  createAppWindow()
  /*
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
  */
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
