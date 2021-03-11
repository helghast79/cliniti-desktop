<template>
  
  <b-container class="home p-0" fluid>

    <b-row class="m-2 home-row">
        
        <b-col cols="12" class="m-2">
           

          <b-card bg-variant="dark" body-class="options-card-body" border-variant="secondary" class="options-card" header="Dicom">
            <b-card-text>
              Manage Dicom P10 files and navigate through patient, studies and series
            </b-card-text>

            <template #footer>
              <b-button to="/dicom-viewer" variant="primary">Open</b-button>
            </template>

            
          </b-card>
         
            


            
      
          <b-card bg-variant="dark" body-class="options-card-body" border-variant="secondary" class="options-card" header="Nifti">
            <b-card-text>
              View volume nifti files and create/edit segmentations
            </b-card-text>

            <template #footer>
              <b-button to="/nifti-viewer" variant="primary">Open</b-button>
            </template>
            
          </b-card>
      
        
        

          <b-card bg-variant="dark" body-class="options-card-body" border-variant="secondary" class="options-card" header="Settings">
            <b-card-text>
              Setup Connection to Pacs and other application options
            </b-card-text>

            <template #footer>
               <b-button to="/settings" variant="primary">Open</b-button>
            </template>
           
          </b-card>
      

      
        </b-col>




    </b-row>

  </b-container>
 
</template>









<script>

  

  export default {
    name: 'Home',
    props:{
      
    },
    components: {
    
    },
    mounted(){
       

     
    },
    methods:{
       

    }
  }

</script>





<style scoped lang="scss">
  .home{
    height: calc(100% - 65px);
    width: 100%;
    top: 0;
    bottom: 0;
     overflow-x: hidden;
    overflow-y: auto;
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
  .home-row{
    height: calc(100% - 20px);
  }
 
</style>
