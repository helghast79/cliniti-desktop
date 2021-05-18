<template>
   <div ref="containerNifti" class="container-nifti w-100">
   
        <NiViewer :filePath="filePath"></NiViewer>
        <!-- <CornerstoneCanvas :imageUrls="imageUrls"></CornerstoneCanvas> -->

  </div>
</template>









<script>
  
    //import { dataService } from "@/services"

    //import CornerstoneCanvas from '@/components/CornerstoneCanvas.vue'
    import NiViewer from'@/components/NiViewer.vue'
    

    export default {
        name: 'NiftiViewer',
        
        components: {
            NiViewer
            //CornerstoneCanvas
        },
        created(){
            
            this.filePath = this.$route.params.filePath || ''
           
        },
        data(){
            return {
                filePath: ''
            //    imageUrls: [],
            //    files: null
            }
        },
        methods:{
            // drop(event) {
            
            //     let _self = this
            //     let dropFiles = event.dataTransfer.files
            //     _self.files = dropFiles
                
                // if(dropFiles && dropFiles.length){
                //     dropFiles.forEach(file => {
                       
                //         var reader = new FileReader();
                        
                //         reader.onload = function(e) {
                //             var contents = e.target.result;
                        
                //             const arrayBufferView = new Uint8Array(contents);
                        
                //             const blob = new Blob([arrayBufferView]);
                //             const urlCreator = window.URL || window.webkitURL;
                            
                //             _self.imageUrls.push( urlCreator.createObjectURL(blob));

                //         }
                //         reader.readAsArrayBuffer(file)

                //     });
                
                // }
           // },
        }
       
    }

</script>




<style scoped lang="scss">
    .container-nifti{
        margin-left: 5px;
        height: calc(100% - 3px);
        width: 100%;
        top: 0;
        bottom: 0;
        overflow: hidden;
    }
</style>