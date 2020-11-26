<template>
   <b-container fluid class="vh-100 container">
   

    <!-- <CornerstoneCanvas></CornerstoneCanvas> -->
    <OhifViewer></OhifViewer>

  </b-container>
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
        // data () {
        //     return {
               
        //     }
        // }
    }

</script>




<style scoped lang="scss">
.container{
   
}
</style>