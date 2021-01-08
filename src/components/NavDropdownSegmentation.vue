<template>
  <b-nav-item :disabled="!imageLoaded" class="p-0 mr-0 ml-2 menu-item-with-text" @click="showSegmentationPanel">
      <i class="fas fa-layer-group"></i>
      <br class="collapse-gone">
      <span class="item-title">Segmentations</span>
  </b-nav-item> 
</template>



<script>
    
  export default {
    name: 'NavDropdownSegmentation',
    methods: {
      showSegmentationPanel(){
        this.$store.dispatch('app/toggleSegmentationPanel', { root: true })
      },
      async saveSegmentationFile(){
        //set default file path for a new segmentation file to be saved in same location as source
        let defaultPath = `${thectx.filePath}${thectx.fileName}_segmentation.nii`
        //if segmentation file was opened add the same name so it can be overwriten
        if(thectx.fileIsSeg){
            defaultPath = `${thectx.filePath}${thectx.fileFullName}`
        }

        for (var p=0; p<window.thectx.segData.length; p++) {
            window.thectx.maskData[p] = window.thectx.segData[p];
        }
        window.thectx.maskImage = window.thectx.maskData.buffer;

        const data = [
            new Uint8Array(window.temp_nii_header,0,window.temp_nii_header.length),
            new Uint8Array(window.thectx.maskImage,0,window.thectx.maskImage.length)
        ];

        const file = new Blob(data);

        //show native save dialog
        let {canceled, filePath} = await dialog.showSaveDialog(WIN,{title: 'Save segmentation', defaultPath: defaultPath }) 
        
        if( !canceled && filePath !== "" ){
            
            var reader = new FileReader()

            reader.onload = function(){
                var buffer = new Buffer.from(reader.result)
                
                fs.writeFile(filePath, buffer, {}, (err, res) => {
                    if(err){
                        console.error(err)
                        return
                    }
                    console.log('nifti saved')
                })
            }

            reader.readAsArrayBuffer(file)
        
        }
        return;
      }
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
    .menu-item-with-text{
      line-height: 19px;
    }
    .item-title{
      font-size: 13px;
      margin-left: 0;
    }
    .collapse-gone{
      display: block;
    }
  }
</style>