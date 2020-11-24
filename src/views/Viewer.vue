<template>
   <b-container fluid class="vh-100 container">
   

    <CornerstoneCanvas></CornerstoneCanvas>

  </b-container>
</template>









<script>

    import CornerstoneCanvas from '@/components/CornerstoneCanvas.vue'

    export default {
        name: 'Viewer',
        components: {
            CornerstoneCanvas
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