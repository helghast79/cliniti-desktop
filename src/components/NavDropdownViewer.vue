<template>
<div>
    
    <b-nav-item-dropdown right class="p-0 mr-0 ml-2 no-caret-drop menu-item-with-text">

        <template v-slot:button-content>
            <em>
                <i class="fas fa-x-ray"></i>
            <br class="collapse-gone">
            </em>
            <span class="item-title">Viewer</span>
        </template>



        <b-dropdown-item :disabled="currentRouteName==='NiftiViewer'" :to="'/nifti-viewer'">
            <div class="mb-1">
                <div  class="form-inline">
                    <span class="on-state d-flex align-items-center">
                        <!-- <div><i class="fas fa-save"></i></div> -->
                        <label title="Save Segmentation" class="ml-3">Nifti Viewer</label>
                    </span>
                </div>
            </div>
        </b-dropdown-item>


        
    
        <b-dropdown-item
        class="text-center"
        :disabled="currentRouteName==='DicomViewer'"
        :to="'/dicom-viewer'"
        >Dicom Viewer</b-dropdown-item>


    </b-nav-item-dropdown> 



</div>
</template>












<script>
    
    //const {remote, ipcRenderer} = require('electron'),
    //dialog = remote.dialog,
    
    
  export default {
    name: 'NavDropdownViewer',
    props:{
        currentRouteName: String
    },
    data: () => ({
        
    }),
    methods: {
    },
    computed: {
      imageLoaded() {
          return this.$store.state.app.imageLoaded;
      }
    }
  }
</script>







<style scoped lang="scss">
  .item-title{
    font-size: 16px;
    margin-left: 15px;
  }
  .collapse-gone{
    display:none;
  }

  @media (min-width: 576px){
    .dropdown-item-with-text a{
      text-overflow: ellipsis;
      overflow-x: hidden;
      max-width: 110px;
    }
    .item-title{
      font-size: 13px;
      margin-left: 0;
    }
    .collapse-gone{
      display: block;
    }
  }
    svg.small-icon{
        width: 0.65em !important;
        padding-top: 2px;
        margin: 0 5px;
  }
  .transparent{
      background-color: transparent;
      color:white;
  }
  .options-toggle-icon{
      font-size: 24px;
  }
</style>
