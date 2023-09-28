'use strict'

import { app, protocol, BrowserWindow, ipcMain, webContents } from 'electron'
import { createProtocol } from 'vue-cli-plugin-electron-builder/lib'
import installExtension, { VUEJS_DEVTOOLS } from 'electron-devtools-installer'
const isDevelopment = process.env.NODE_ENV !== 'production'

import walkdir from 'walkdir'
import FU from '@/utils/fileUtils'

import path from 'path';
import util from 'util';
import splitter from '@/utils/splitPath';
import mime from 'mime';


//google credentials
//google app API key: AIzaSyDkaPGYJUM_nkQU-8wULe3I_9N9coQpWRw
//ID: 928322545521-qfej4l500lil2t37ro00edoeva687r5d.apps.googleusercontent.com
//key: UX-Pl1faEvKdAwNPjgL1s_lu


const { dialog } = require('electron')
var authWin = null
var appWin = null
var authReloadAvailable = false

//import { authService } from '@/services'
import { node } from 'webpack'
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
  //createLogoutWindow()
  destroyAppWin()
});





ipcMain.handle('convertFolderToNifti', async (event, source, destination, options)=>{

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









// async function createAuthWindow () {

//   destroyAuthWin()

//   // Create the browser window.
//   authWin = new BrowserWindow({
//     width: 350,
//     minWidth:300,
//     maxWidth: 400,
//     height: 600,
//     minHeight:550,
//     maxHeight: 650,
//     webPreferences: {
//       nodeIntegration: false,
//       enableRemoteModule: false
//     }
//   })
  
//   authWin.setBackgroundColor('#000')
//   authWin.loadURL(authService.getAuthenticationURL())
  
//   // const {
//   //   session: { webRequest }
//   // } = authWin.webContents

//   const filter = {
//     urls: ['file:///callback*']
//   }
 
//   authWin.webContents.session.webRequest.onBeforeRequest(filter, async ({ url }) => {
//     authWin.restore()
   
//     const result = await authService.loadTokens(url).catch((e) => {
//       console.error('got error: ', e.message)
//     })
    
//     if(result === 'ok'){
//       createAppWindow()
//       return destroyAuthWin() 
//     } 
//     authWin.reload()
//   })

//   authWin.webContents.on("did-fail-load", function() {
    
//     authWin.minimize()
    
//     dialog.showMessageBox(null,
//       {
//         type:'error',
//         title: 'Error Authentication',
//         message:  'Seems internet connection is not available',
//         buttons: ['Quit Application', 'Retry connect'],
//         defaultId: 1, // bound to buttons array
//         cancelId: 1
//       })
//     .then(result => {
//       if (result.response === 0) {
//         destroyAuthWin()
//       }else{
//         authWin.reload()
//       }
      
//     });

//   });


//   authWin.webContents.on("did-stop-loading", function() { //or dom-ready
//     authWin.restore()
//   });

//   authWin.on('authenticated', () => {
//     console.log('---__Authenticated __----')
//     createAppWindow()
//     destroyAuthWin()
//   })

//   authWin.on('closed', () => {
//     authWin = null
//   })

// }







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









// function createLogoutWindow(openAuthWin = false) {
//   const logoutWindow = new BrowserWindow({
//     show: false,
//   });

//   logoutWindow.loadURL(authService.getLogOutUrl());

//   logoutWindow.on('ready-to-show', async () => {
    
//     await authService.logout();
//     if(openAuthWin){
//       createAuthWindow()
//     }
//     logoutWindow.close();
//   });
// }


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






//catch any unhandle promise rejection errors and avoid application crash
process.on('unhandledRejection', (reason, p) => {
  console.error(`Unhandled Rejection at: ${JSON.stringify(p)} reason: ${reason}`);
})






ipcMain.on('rescan-directory', (event, rootdir, nodeIndex) => {
  scanDirectory(rootdir, nodeIndex);
})
ipcMain.handle('rescan-directory2',  async (event, dirPath)=>{
  let nodes = []

  const files = fs.readdirSync(dirPath)

  files.forEach(function(file) {
    const filePath = path.normalize(dirPath + "/" + file)
    
    const thisNode = {
      title: file,
      data:{
        path: filePath
      }
    }

    if (fs.statSync(filePath).isDirectory()) {
      thisNode.isLeaf = false
      thisNode.isDraggable = false
      thisNode.isExpanded = false
      thisNode.data.type = 'folder'
    } else {
      thisNode.isLeaf = true
      thisNode.isDraggable = true
      thisNode.data.type = 'file'
    }
    nodes.push(thisNode)
  })

  
  return nodes
})






async function scanDirectory(rootdir, nodeIndex) {
  let nodes = []
   
  walkdir(rootdir, {})
  .on('file', (fn, stat) => {
    //nodes.push(fn)
    addPathToTree(fn.slice(rootdir.length), stat, false, nodes, rootdir)
    //appWin.webContents.send('file', fn.slice(rootdir.length), stat);
    //appWin.webContents.send('file', fn, stat);
  })
  .on('directory', (fn, stat) => {
  
    addPathToTree(fn.slice(rootdir.length), stat, true, nodes, rootdir)
    //appWin.webContents.send('directory', fn.slice(rootdir.length), stat);
    //appWin.webContents.send('directory', fn, stat);
  })
  .on('error', (fn, err) => {
    console.error(`!!!! ${fn} ${err}`);
  })
  .on('end', (fn, err) => {

    //sort nodes alphabetically
    nodes.sort( (a,b) => a.title.localeCompare(b.title) ) 
    //sort by tipe
    nodes.sort( (a,b) => {
      if( a.isLeaf && !b.isLeaf){
        return 1
      }else if( !a.isLeaf && b.isLeaf){
        return -1
      }else{
        return 0
      }
    })

    appWin.webContents.send('walkDirectory', nodes, nodeIndex);
  })

}





async function addPathToTree(fn, stat, isDir, curnodes, rootdir) {
  const root = rootdir
  fn = path.normalize(fn);
  const basenm = path.basename(fn);
  const split = splitter(fn);
 
  for (let dir of split.dirs) {
    
      if (dir === '.' || dir === '') continue;
      
      let found = undefined;
      for (let cur of curnodes) {
          if (cur.isLeaf === false && cur.title === dir) {
              found = cur;
              break;
          }
      }
      if (!found) {
          let newnode = {
              title: dir, 
              isLeaf: false, 
              children: [],
              isExpanded: false,
              isDraggable: false,
              data: { 
                  type: "DIRECTORY",
                  root: root,
                  pathname: fn, 
                  stat 
              }
          };
          
          curnodes.push(newnode);
          curnodes = newnode.children;
      } else {
          curnodes = found.children;
      }
  }
  let newnode = {
      title: basenm, 
      isLeaf: !isDir, 
      isExpanded: false,
      isDraggable: true,
      data: { 
          type: mime.getType(fn),
          root: root,
          pathname: fn,
          stat
      }
  }

  if(isDir){
    newnode.isExpanded = false
    newnode.children = []
  }else{
    
    const fileIsDicom = FU.checkIfFileIsDicomP10(`${rootdir}${fn}`)

    if( fileIsDicom ){
      newnode.data.type = "dicom"
    }else if( fn.endsWith('.nii') || fn.endsWith('.nii.gz')){
      newnode.data.type = "nifti"
    }else if(newnode.data.type && newnode.data.type.startsWith('image/')){
      newnode.data.type = "image"
    }else{
      newnode.data.type = "other"
    }

  }

  // if (!newnode.isLeaf) newnode.children = []

  // if (!newnode.data.type) newnode.data.type = "text/plain";
  // if (newnode.data.type.startsWith('image/')) newnode.data.type = "IMAGE";
  // if (fn.endsWith('.ejs')) newnode.data.type = "EJS";
  // if (fn.endsWith('.vue')) newnode.data.type = "VUEJS";
  // if (!newnode.isLeaf) newnode.children = [];
  
  curnodes.push(newnode);
}





ipcMain.on('scan-file', async (event, filePath, dicomList) => {
  
  const obj = await FU.getDicomP10Simplified(filePath)
  if(obj.filetype === 'dicom'){
      validateDicom(obj.file, dicomList)
  }
  event.sender.send('file-scanned', obj.file, obj.filetype, dicomList )
 
});






function validateDicom(dicom, dicomList){
        
  //dicom ex:
    //StudyInstanceUID
    //SeriesInstanceUID
    //SOPInstanceUID
    //PatientName
    //StudyDate
    //SeriesDate
    //Modality
    //StudyDescription
    //SeriesDescription
    //BodyPartExamined
    //SeriesNumber
    //InstanceNumber
    //endian
    //file

  //distribute files across study and series 
  dicom.name = `${dicom.file}`

  //util function to get the index of the object in dicomList array by id,
  //id is set to studyId, seriesId or instanceId if present or 'other' for study/series and 'filename' for intances if not 
  const getIndexOfArrayByKey = (val, arr)=>{
    let index = -1
    const key = 'id' //in this case dicomList elements (objs) have the an id for reference
    for(let i=0;i<arr.length;i++){
      if(arr[i][key] === val) {
        index = i
        break
      }
    }
    return index
  }
  const ID = () => Math.random().toString(36).substr(2, 9)
  const formatDate = (d) => {
    if(!d || !d.length || d.length!==8) return d
    return  [d.slice(0, 4), d.slice(4, 6), d.slice(6)].join('.'); 
  }
  const bytesToSize = bytes => {
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    if (bytes == 0) return '0 Byte';
    let i = parseInt(Math.floor(Math.log(bytes) / Math.log(1024)));
    return Math.round(bytes / Math.pow(1024, i), 2) + ' ' + sizes[i];
  }
  const formatStudyName = (description, patientName, studyDate)=>{
    return `<span class="study-description">
              ${description || ''}
            </span>
            <span class="study-patient-name ml-2">
              ${patientName || '?'}
            </span>
            <span class="study-date ml-2">
              ${formatDate(studyDate)}
            </span>`
  }
  const formatSeriesName = (modality, seriesNumber, bodyPartExamined, description)=>{
    return `<span class="badge bg-other bg-${modality || 'other'}">
                ${modality || '?'}
            </span>
            <span class="series-number ml-2">
              #${seriesNumber || '?'}
            </span>
            <span class="body-part-examined ml-2">
              ${bodyPartExamined || ''}
            </span>
            <span class="series-description ml-2">
              ${description || ''}
            </span>`
  }
  const formatInstanceName = (instanceNumber, filename, filesize)=>{
    return `<span class="instance-number">
              #${instanceNumber || '?'}
            </span>
            <span class="filename ml-2">
              ${filename}
            </span>
            <span class="px-2 py-1 badge bg-filesize ml-2">
                ${bytesToSize(filesize)}
            </span>`
  }

  let studyRow, seriesRow, instanceRow
  

  //no studyID
  if( !dicom.StudyInstanceUID){
    
    studyRow = {
      id: ID(),
      generated: true,
      name: formatStudyName(dicom.StudyDescription, dicom.PatientName, dicom.StudyDate),
      childIsVisible: false,
      items: []
    }
    dicomList.push(studyRow)
     
    seriesRow = {
      id: ID(),
      generated: true,
      name: formatSeriesName(dicom.Modality, dicom.SeriesNumber, dicom.BodyPartExamined, dicom.SeriesDescription),
      childIsVisible: false,
      items: []
    }
    studyRow.items.push(seriesRow)

    instanceRow = {
      id: dicom.SOPInstanceUID || dicom.file.name,
      name: formatInstanceName(dicom.InstanceNumber, dicom.file.name, dicom.file.size),
      file: dicom.file
    }
    seriesRow.items.push(instanceRow)
    
   
  //dicom has studyID
  }else{
    
    //find the study row if present or add a new one
    const studyIndex = getIndexOfArrayByKey(dicom.StudyInstanceUID, dicomList)
    
    if(studyIndex < 0){
      studyRow = {
        id: dicom.StudyInstanceUID,
        generated: false,
        name: formatStudyName(dicom.StudyDescription, dicom.PatientName, dicom.StudyDate),
        childIsVisible: false,
        items: []
      }
      dicomList.push(studyRow)
    }else{
      studyRow = dicomList[studyIndex]
    }

    //no seriesID - add to other
    if( !dicom.SeriesInstanceUID){
      seriesRow = {
        id: ID(),
        generated: true,
        name: formatSeriesName(dicom.Modality, dicom.SeriesNumber, dicom.BodyPartExamined, dicom.SeriesDescription),
        childIsVisible: false,
        items: []
      }
      studyRow.items.push(seriesRow)
      
      instanceRow = {
        id: dicom.SOPInstanceUID || dicom.file.name,
        name: formatInstanceName(dicom.InstanceNumber, dicom.file.name, dicom.file.size),
        file: dicom.file
      }
      seriesRow.items.push(instanceRow)
     
      
    //dicom has seriesID
    }else{

      //find the series row if present or add a new one
      const seriesIndex = getIndexOfArrayByKey(dicom.SeriesInstanceUID, studyRow.items)
      if(seriesIndex < 0){
        seriesRow = {
          id: dicom.SeriesInstanceUID,
          generated: false,
          name: formatSeriesName(dicom.Modality, dicom.SeriesNumber, dicom.BodyPartExamined, dicom.SeriesDescription),
          childIsVisible: false,
          items: []
        }
        studyRow.items.push(seriesRow)
      }else{
        seriesRow = studyRow.items[seriesIndex]
      }

      if(!dicom.SOPInstanceUID){
        instanceRow = {
          id: ID(),
          name: formatInstanceName(dicom.InstanceNumber, dicom.file.name, dicom.file.size),
          file: dicom.file
        }
        seriesRow.items.push(instanceRow)
      
      //dicom has instanceUID
      }else{
        
        const instanceIndex = getIndexOfArrayByKey(dicom.SOPInstanceUID, seriesRow.items) 
        if( instanceIndex >= 0){
          //already added - do nothing
        }else{
          
          instanceRow = {
            id: dicom.SOPInstanceUID,
            name: formatInstanceName(dicom.InstanceNumber, dicom.file.name, dicom.file.size),
            file: dicom.file
          }
          seriesRow.items.push(instanceRow)
        }
      }
      
    }//series
    
  }//study

}
