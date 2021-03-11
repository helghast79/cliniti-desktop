<template>
  
  <b-container class="settings p-0" fluid>
    
    <div class="w-100 mt-3 mb-4 title">Settings</div>
    
    <b-row class="m-2 ">
      
       
      <b-col cols="12" class="m-2">
          
          <b-form>

            <div class="my-3">

              <b-input-group description="Location to look for nifti files">
                <template #prepend>
                    <b-input-group-text class="transparent text-light">Nifti source folder</b-input-group-text>
                </template>
                <b-form-input disabled v-model="niftiSourceFolder"></b-form-input>
                <template #append>
                    <b-button class="m-0" variant="outline-light" @click="chooseNiftiSourceFolder"><i class="fas fa-folder-open"></i></b-button>
                </template>
              </b-input-group>
            </div>



            <div class="my-3">
              <b-input-group description="Location to look for dicom files">
                <template #prepend>
                    <b-input-group-text class="transparent text-light">Dicom source folder</b-input-group-text>
                </template>
                <b-form-input disabled v-model="dicomSourceFolder"></b-form-input>
                <template #append>
                    <b-button class="m-0" variant="outline-light" @click="chooseDicomSourceFolder"><i class="fas fa-folder-open"></i></b-button>
                </template>
              </b-input-group>
            </div>





            <div class="text-right">
             
                <b-button class="my-0 mx-3 px-3" variant="danger" @click="saveSettings"><i class="fas fa-save"></i></b-button>
                <b-button class="my-0 mx-3 px-3" variant="light" @click="resetSettings"><i class="fas fa-undo"></i></b-button>
              
            </div>

          </b-form>
           


      </b-col>

    </b-row>

  </b-container>
 
</template>









<script>

  const {remote, ipcRenderer} = require('electron'),
  dialog = remote.dialog,
  WIN = remote.getCurrentWindow(),
  fs = require('fs');

  export default {
    name: 'Settings',
    props:{
      
    },
    components: {
    
    },
    mounted(){
      this.loadInitialSettings()  
    },
    data(){
      return {
        niftiSourceFolder: "",
        dicomSourceFolder: ""
      }
    },
    methods:{
      loadInitialSettings(){
        let settings = this.$store.state.app.settings
        this.niftiSourceFolder = settings.niftiSourceFolder
        this.dicomSourceFolder = settings.dicomSourceFolder
      },
      saveSettings(){
        this.$store.dispatch('app/saveSettings', {
          niftiSourceFolder: this.niftiSourceFolder,
          dicomSourceFolder: this.dicomSourceFolder 
        })
      },
      resetSettings(){
        //this.$store.dispatch('app/resetSettings')
        this.loadInitialSettings()  
      },
      chooseNiftiSourceFolder(){
        let folderToConvert = dialog.showOpenDialogSync({title: 'Where to look for nifti files? Select folder location', properties: ['openDirectory'] })

        if(folderToConvert){
            this.niftiSourceFolder = folderToConvert[0]
        }
      },
      chooseDicomSourceFolder(){
        let folderToConvert = dialog.showOpenDialogSync({title: 'Where to look for nifti files? Select folder location', properties: ['openDirectory'] })

        if(folderToConvert){
            this.dicomSourceFolder = folderToConvert[0]
        }
      }
      

    }
  }

</script>





<style scoped lang="scss">
  .settings{
    height: calc(100% - 65px);
    width: 100%;
    top: 0;
    bottom: 0;
     overflow-x: hidden;
    overflow-y: auto;
  }
  .settings .title{
    font-size: 25px;
  }
  .options-card{
    float:left;
    width: 300px;
    height: 250px;
   
    margin: 20px;
  }
  .options-card-body{
     padding: 20px;
  }
  .settings-row{
    height: calc(100% - 20px);
  }
  .transparent{
    background-color: transparent!important;
  }
 
</style>
