<template>
   <div class="p-3">
   

    <!-- <CornerstoneCanvas></CornerstoneCanvas> -->
    <OhifViewer></OhifViewer>

  </div>
</template>









<script>

    //import CornerstoneCanvas from '@/components/CornerstoneCanvas.vue'
    import OhifViewer from '@/components/OhifViewer.vue'

    export default {
        name: 'Viewer',
        components: {
            OhifViewer
            //CornerstoneCanvas
        },
        props:{
            studyId: String
        }
        // data () {
        //     return {
               
        //     }
        // }
    }

</script>




<style scoped lang="scss">

</style>