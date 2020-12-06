<template>
  
  <div class="home"></div>
 
</template>









<script>

  //import * as daikon from './legacy/daikon-min.js'
  //import * as IL from './legacy/imageLoad.js'

  //import $ from 'jquery'
  import * as notification from 'tauri/api/notification'
  import * as dialog from 'tauri/api/dialog'
  import * as fs from 'tauri/api/fs'



  const defaultFolder = '/Users/helghast/Pictures/Medical Samples/Dr. Celso/TARDE__FCA__CASO_10__'
  const defaultNiftiFile = '/Users/helghast/Pictures/Medical Samples/niftis/sample_1.nii.gz'


  //for dev mainly
  //window.$ = $
  //window.IL = IL
  window.defaultFolder = defaultFolder
  window.defaultNiftiFile = defaultNiftiFile
  //tauri api available as __TAURI__ in window
    

  export default {
    name: 'Home',
    props:{
      
    },
    components: {
    
    },
    async mounted(){
        //this.notify('notifications are enabled')
     
        //console.log('ready---: ', document.readyState )
     

        //open dialog and allow selecting a folder, f returns full path to that folder
        //dialog.open({directory: true, multiple: false}).then( f =>{ console.log(f)})
        
        //const listFiles = await fs.readDir(defaultFolder)
        
   
        //this.loadLocalNifti(defaultNiftiFile)


        //const firstInage = listFiles[0].path
        //let file = await fs.readBinaryFile(firstInage)

     
    },
    methods:{
        //maybe this can be turned into a service available everywhere
        // notify(message){
        //     notification.isPermissionGranted().then( granted=>{
        //         if(granted){
        //             notification.sendNotification(message)
        //         }
        //     })
        // },
        // async loadLocalNifti(path){
        //    const fileBuffer =  await fs.readDir(defaultFolder)
        //    //IL.handleFileStream(fileBuffer)
        // }

    }
  }

</script>





<style scoped lang="scss">

 
</style>
