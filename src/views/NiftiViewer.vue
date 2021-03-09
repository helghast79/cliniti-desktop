<template>
   <div ref="containerNifti" class="container-nifti w-100" @dragenter.prevent @dragover.prevent @drop.prevent="drop">
   
        <!-- <NiViewer></NiViewer> -->
        <CornerstoneCanvas :imageUrls="imageUrls"></CornerstoneCanvas>
  </div>
</template>









<script>
    
    //import NiViewer from '@/components/NiViewer.vue'
    
    //import { dataService } from "@/services"
    import CornerstoneCanvas from '@/components/CornerstoneCanvas.vue' //'@/components/NiViewer.vue'//'@/components/CornerstoneCanvas.vue'
    // import NiViewer from'@/components/NiViewer.vue'
    //import OhifViewer from '@/components/OhifViewer.vue'

    export default {
        name: 'NiftiViewer',
        components: {
            //NiViewer
            CornerstoneCanvas
        },
        data(){
            return {
               imageUrls: []
            }
        },
        methods:{
            drop(event) {
            
                let _self = this
                let dropFiles = event.dataTransfer.files
                
                if(dropFiles && dropFiles.length){
                    dropFiles.forEach(file => {
                       
                        var reader = new FileReader();
                        
                        reader.onload = function(e) {
                            var contents = e.target.result;
                        
                            const arrayBufferView = new Uint8Array(contents);
                        
                            const blob = new Blob([arrayBufferView]);
                            const urlCreator = window.URL || window.webkitURL;
                            
                            _self.imageUrls.push( urlCreator.createObjectURL(blob));
console.log('imageUrls changed')
                        }
                        reader.readAsArrayBuffer(file)

                    });
                
                }
            },
        }
       
    }

</script>




<style scoped lang="scss">
    .container-nifti{
        height: calc(100% - 64px);
        width: 100%;
        top: 0;
        bottom: 0;
        overflow: hidden;
    }
</style>