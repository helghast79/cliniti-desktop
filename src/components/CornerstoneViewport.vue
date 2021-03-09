<template>
    <div class="w-100 h-100">
        <div class="image-canvas" align-v="stretch" align-h="stretch" align-content="stretch">
            <div ref="canvas"
            align-self="stretch"
            @contextmenu.prevent="()=>false"
            unselectable='on'
            onselectstart='return false;'
            onmousedown='return false;'></div>
            
        </div>
        <div class="slider h-100">
            <b-form-slider
            :value="stackValue"
            @slide-start="stackSlideStart"
            @slide-stop="stackSlideStop"
            :orientation="'vertical'">
            </b-form-slider>
        </div>
    </div>
        
</template>









<script>
    
    import Hammer from "hammerjs";
    import dicomParser from "dicom-parser";
    import * as cornerstone from "cornerstone-core";
    import * as cornerstoneMath from "cornerstone-math";
    //import * as cornerstoneWADOImageLoader from "cornerstone-wado-image-loader";
    import * as cornerstoneNIFTIImageLoader from "@cornerstonejs/nifti-image-loader";
    import * as cornerstoneTools from "cornerstone-tools";

    //  -- for testing
    //window.Hammer = Hammer;
    //window.dicomParser = dicomParser;
    window.cornerstone = cornerstone;
    //window.cornerstoneMath = cornerstoneMath;
    //window.cornerstoneWADOImageLoader = cornerstoneWADOImageLoader;
    window.cornerstoneTools = cornerstoneTools;
    window.cornerstoneNIFTIImageLoader = cornerstoneNIFTIImageLoader;
    
    // Externals
    //cornerstoneWADOImageLoader.external.cornerstone = cornerstone;
    //cornerstoneWADOImageLoader.external.dicomParser = dicomParser;
    cornerstoneNIFTIImageLoader.external.cornerstone = cornerstone;
    //const ImageId = cornerstoneNIFTIImageLoader.nifti.ImageId;
    cornerstoneNIFTIImageLoader.nifti.streamingMode = true;

    

    cornerstoneTools.external.cornerstoneMath = cornerstoneMath;
    cornerstoneTools.external.cornerstone = cornerstone;
    cornerstoneTools.external.Hammer = Hammer;

    const ImageId = cornerstoneNIFTIImageLoader.nifti.ImageId;

    export default {
        name: 'CornerstoneVieweport',
        props: {
            imageUrls: Array,
            dimension: String,
            synchronizer: Object
        },
        data () {
            return {
               stackValue:0,
               imageIds: [],
              
            }
        },
        computed: {
           
        },
        watch:{
            imageUrls: function (newVal, oldVal) {
                const _self = this

                
                let canvas = _self.$refs.canvas

                for (const imageUrl of newVal) {
                    const imageIdObject = ImageId.fromURL(`nifti:${imageUrl}` )
                    _self.loadAndViewImage(canvas, `nifti:${imageIdObject.filePath}#${_self.dimension},t-0`)
                }
            }
        },
        created() {
             
        },
        mounted () {
         
          

            //cornerstoneTools.init()
            cornerstoneTools.init({
                globalToolSyncEnabled: true
            });

            // const WwwcTool = cornerstoneTools.WwwcTool;
            // const PanTool = cornerstoneTools.PanTool;
            // const PanMultiTouchTool = cornerstoneTools.PanMultiTouchTool;
            // const ZoomTool = cornerstoneTools.ZoomTool;
            // const ZoomTouchPinchTool = cornerstoneTools.ZoomTouchPinchTool;
            // const ZoomMouseWheelTool = cornerstoneTools.ZoomMouseWheelTool;
            // const StackScrollMouseWheelTool = cornerstoneTools.StackScrollMouseWheelTool
            // const OrientationMarkersTool = cornerstoneTools.OrientationMarkersTool
        

            // // //Add them
            // cornerstoneTools.addTool(PanTool);
            // cornerstoneTools.addTool(ZoomTool);
            // cornerstoneTools.addTool(WwwcTool);
            // cornerstoneTools.addTool(PanMultiTouchTool);
            // cornerstoneTools.addTool(ZoomTouchPinchTool);
            // cornerstoneTools.addTool(ZoomMouseWheelTool);
            // cornerstoneTools.addTool(StackScrollMouseWheelTool)
            // cornerstoneTools.addTool(OrientationMarkersTool);
            



            // // // Set tool modes
            // cornerstoneTools.setToolActive("Pan", { mouseButtonMask: 1 }); // Middle
            // cornerstoneTools.setToolActive("Zoom", { mouseButtonMask: 4 }); // Right
        
            // cornerstoneTools.setToolActive('StackScrollMouseWheel', {})
        

        },
        methods:{
            stackSlideStart () {
                //console.log('slideStarted')
            },
            stackSlideStop () {
                //console.log('slideStopped')
            },
            loadAndViewImage(element, imageId) {
                const _self = this
                const imageIdObject = ImageId.fromURL(imageId);
                element.dataset.imageId = imageIdObject.url;
              
               // Enable Canvas
                let canvas = this.$refs.canvas;
                console.log(canvas)
                cornerstone.enable(canvas)//, {
                // //  renderer: "webgl"
                // //});

                try {
                    cornerstone.loadAndCacheImage(imageIdObject.url).then(function(image) {

                        const numberOfSlices = cornerstone.metaData.get('multiFrameModule', imageIdObject.url).numberOfFrames;
                        const stack = {
                            currentImageIdIndex: imageIdObject.slice.index,
                            imageIds: Array.from(Array(numberOfSlices), (_, i) => `nifti:${imageIdObject.filePath}#${imageIdObject.slice.dimension}-${i},t-0`)
                        };
                        console.log(stack)
                        const viewport = cornerstone.getDefaultViewportForImage(element, image);
                        cornerstone.displayImage(element, image, viewport);
                        cornerstone.resize(element, true);

                        cornerstoneTools.addStackStateManager(element, ['stack']);
                        cornerstoneTools.addToolState(element, 'stack', stack);
                        // cornerstoneTools.mouseInput.enable(element);
                        // cornerstoneTools.mouseWheelInput.enable(element);
                        //cornerstoneTools.pan.activate(element, 2);
                        //cornerstoneTools.zoom.activate(element, 4);
                        //cornerstoneTools.stackScrollWheel.activate(element);
                        //cornerstoneTools.orientationMarkers.enable(element);

                        _self.synchronizer.add(element);
                        cornerstoneTools.stackPrefetch.enable(element);
                        //cornerstoneTools.referenceLines.tool.enable(element, _self.synchronizer);
                        //cornerstoneTools.crosshairs.enable(element, 1, _self.synchronizer);


                        const WwwcTool = cornerstoneTools.WwwcTool;
                        const PanTool = cornerstoneTools.PanTool;
                        const PanMultiTouchTool = cornerstoneTools.PanMultiTouchTool;
                        const ZoomTool = cornerstoneTools.ZoomTool;
                        const ZoomTouchPinchTool = cornerstoneTools.ZoomTouchPinchTool;
                        const ZoomMouseWheelTool = cornerstoneTools.ZoomMouseWheelTool;
                        const StackScrollMouseWheelTool = cornerstoneTools.StackScrollMouseWheelTool
                        const OrientationMarkersTool = cornerstoneTools.OrientationMarkersTool
                    

                        // //Add them
                        cornerstoneTools.addTool(PanTool);
                        cornerstoneTools.addTool(ZoomTool);
                        cornerstoneTools.addTool(WwwcTool);
                        cornerstoneTools.addTool(PanMultiTouchTool);
                        cornerstoneTools.addTool(ZoomTouchPinchTool);
                        cornerstoneTools.addTool(ZoomMouseWheelTool);
                        cornerstoneTools.addTool(StackScrollMouseWheelTool)
                        cornerstoneTools.addTool(OrientationMarkersTool);
                        
                        // // Set tool modes
                        cornerstoneTools.setToolActive("Pan", { mouseButtonMask: 1 }); // Middle
                        cornerstoneTools.setToolActive("Zoom", { mouseButtonMask: 4 }); // Right
                        cornerstoneTools.setToolActive('StackScrollMouseWheel', {})

                    }, function(err) {
                        throw err;
                        alert(err);
                    });
                } catch(err) {
                    throw err;
                    alert(err);
                }
            }
        }
           
    }

</script>





<style scoped lang="scss">
  
    .image-canvas {
        width: calc(100% - 25px);
        height: 100%;
        padding: 5px;
        float: left;
      
    }
    .slider{
        padding: 10px 0;
    }
    .slider > div{
        height: 100%!important;
    }
    ::v-deep .slider .slider.slider-vertical{
        height: 100%!important;
    }
</style>
