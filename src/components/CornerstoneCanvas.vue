<template>
    
    <b-row class="h-100 w-100 m-0 p-1">
        <b-col cols="6" class="d-flex flex-column">
            <b-row class="flex-grow-1" align-content="center" align-h="center">
                <CornerstoneViewport :synchronizer="synchronizer" :dimension="'x'" :imageUrls="imageUrls"></CornerstoneViewport>
            </b-row>
            <b-row class="flex-grow-1" align-content="center" align-h="center">
                <CornerstoneViewport :synchronizer="synchronizer" :dimension="'y'" :imageUrls="imageUrls"></CornerstoneViewport>
            </b-row>
        </b-col>

        <b-col cols="6" class="d-flex flex-column">
            <b-row class="flex-grow-1" align-content="center" align-h="center">
                <CornerstoneViewport :synchronizer="synchronizer" :dimension="'z'" :imageUrls="imageUrls"></CornerstoneViewport>
            </b-row>
            <b-row class="flex-grow-1" align-content="center" align-h="center">
                <div class="volume-3d"></div>
            </b-row>
        </b-col>

    </b-row>

   
</template>









<script>


    import CornerstoneViewport from '@/components/CornerstoneViewport'
    import * as cornerstoneTools from "cornerstone-tools";

    export default {
        name: 'CornerstoneCanvas',
        components:{
            CornerstoneViewport
        },
        props:{
            imageUrls: Array
        },
        data () {
            return {
                synchronizer: null
            }
        },
        // computed: {
        //     imageIds(){
        //         console.log(this.imageUrls)
        //     }
        // },
        mounted() {
            this.synchronizer =  new cornerstoneTools.Synchronizer("cornerstonenewimage", cornerstoneTools.updateImageSynchronizer)
        },
        beforeDestroy () {
        },
        watch:{
            imageUrls: function (newVal, oldVal) {
                console.log('imageUrls changed in cornerstone canvas', newVal)
            }
        },
        methods:{
          
            async loadImage(url, dimension, synchronizer) {
                
              
            },
            initCanvasTools(imageIdObject, dimension) {
                
                
            }
          
        }
    }

</script>





<style scoped lang="scss">
    .viewports{
        padding-bottom:75px;
    }
    #loadProgress {
        font-size: 20px;
        width: 100%;
        text-align: left;
        margin-left: 15px;
        padding:10px;
    }
</style>
