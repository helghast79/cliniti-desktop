<template>
   <div ref="containerNifti" class="container-nifti">
   
        <NiViewer></NiViewer>

  </div>
</template>









<script>
    
    import NiViewer from '@/components/NiViewer.vue'
    //import { dataService } from "@/services"
    //import CornerstoneCanvas from '@/components/CornerstoneCanvas.vue'
    //import OhifViewer from '@/components/OhifViewer.vue'


    export default {
        name: 'NiftiViewer',
        components: {
            NiViewer
        },
        methods:{
            
        }
       
    }

</script>




<style scoped lang="scss">
    .container-nifti{
        // position: absolute;
        width: 100%;
        top: 0;
        // margin-top: 56px;
        bottom: 0;
    }
</style>