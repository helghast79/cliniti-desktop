<template>
    <div class="w-100 h-100">
        <div ref="cscanvas" class="image-canvas" align-v="stretch" align-h="stretch" align-content="stretch">
            <div ref="canvas"
            @cornerstonenewimage="imageLoaded"
            @cornerstonetoolsstackscroll="scrollChanged"
            :style="canvasStyle"
            @contextmenu.prevent="()=>false"
            unselectable='on'
            onselectstart='return false;'
            onmousedown='return false;'></div>
            
        </div>
        <div class="slider" :style="sliderStyle">
            <b-form-slider
            
            :value="stackValue"
            :min=0
            :max="totalSlices-1"
            :step="1"
            @change="sliceSliderChanged"
            :orientation="'vertical'">
            </b-form-slider>
        </div>
    </div>
        
</template>









<script>
    



    import { mapState } from 'vuex'
    import Hammer from "hammerjs";
    import dicomParser from "dicom-parser";
    import * as cornerstone from "cornerstone-core";
    import * as cornerstoneMath from "cornerstone-math";
    //import * as cornerstoneWADOImageLoader from "cornerstone-wado-image-loader";
    import * as cornerstoneNIFTIImageLoader from "@cornerstonejs/nifti-image-loader";
    import * as cornerstoneTools from "cornerstone-tools";

    //to force scrolling to image    
    const scrollToIndex = cornerstoneTools.importInternal('util/scrollToIndex');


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
                stack:{},
                totalSlices:0,
               stackValue:0,
               imageIds: [],
                cw: 200,
                ch: 200
            }
        },
        computed: {
           ...mapState({
                windowWidth: state => state.app.width || window.innerWidth,
                windowHeight: state => state.app.height || window.innerHeight
            }),
            canvasStyle(){
                return {
                    width: `${this.cw}px`,
                    height: `${this.ch}px`
                }
            },
            sliderStyle(){
                return {
                    height: `${this.ch}px`
                }
            },
           
        },
        watch:{
            windowWidth(newValue, oldValue) {
                this.resizeCanvas(newValue, this.windowHeight)
            },
            windowHeight(newValue, oldValue) {
                this.resizeCanvas(this.windowWidth, newValue)
            },
            imageUrls: function (newVal, oldVal) {
                const _self = this

                
                let canvas = _self.$refs.canvas

                for (const imageUrl of newVal) {
                    const imageIdObject = ImageId.fromURL(`nifti:${imageUrl}` )
                    _self.loadAndViewImage(canvas, `nifti:${imageIdObject.filePath}#${_self.dimension},t-0`)
                }
            },

        },
        created() {
            
        },
        destroyed(){
            //this.$refs.canvas.removeEventListener('cornerstonetoolsstackscroll', this.scrollChanged);
        },
        mounted () {
            //this.$refs.canvas.addEventListener('cornerstonetoolsstackscroll', this.scrollChanged);
            this.resizeCanvas(this.windowWidth, this.windowHeight)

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
            sliceSliderChanged(e){
                const canvas = this.$refs.canvas
                const viewport = cornerstone.getViewport(canvas)
                //tell cornerstone to change the currentStackIndex and emmit specific events like 'cornerstonetoolsstackscroll' (will not load the actual image)
                scrollToIndex(canvas, e.newValue )
                //force cornerstone to load and display the new image
                cornerstone.loadImage(this.stack.imageIds[e.newValue]).then(function(image) {
                    cornerstone.displayImage(canvas, image, viewport);
                })
            },
            imageLoaded(e){
                //console.log(e)
            },
            scrollChanged(e){
                this.stackValue = e.detail.newImageIdIndex
            },
            resizeCanvas(w,h){
                this.cw = ((w - 300)/2) - 25 -10
                this.ch = (h / 2) - 10
                
                //this.$nextTick(() => {
                    //cornerstone.resize(this.$refs.canvas);
                //})
            },
            loadAndViewImage(element, imageId) {
                const _self = this
                const imageIdObject = ImageId.fromURL(imageId);
                element.dataset.imageId = imageIdObject.url;
             
               // Enable Canvas
                let canvas = this.$refs.canvas;
                //window[`canvas${_self.dimension}`] = canvas
                //console.log(canvas)
                cornerstone.enable(canvas)//, {
                // //  renderer: "webgl"
                // //});

                try {
                    cornerstone.loadAndCacheImage(imageIdObject.url).then(function(image) {

                        const numberOfSlices = cornerstone.metaData.get('multiFrameModule', imageIdObject.url).numberOfFrames
                        
                        _self.totalSlices = numberOfSlices
                        _self.stack = {
                            currentImageIdIndex: imageIdObject.slice.index,
                            imageIds: Array.from(Array(numberOfSlices), (_, i) => `nifti:${imageIdObject.filePath}#${imageIdObject.slice.dimension}-${i},t-0`)
                        };
                    //window[`stack${_self.dimension}`] = _self.stack
                        //console.log(stack)
                        const viewport = cornerstone.getDefaultViewportForImage(element, image);
                    //window[`viewport${_self.dimension}`] = viewport
                        cornerstone.displayImage(element, image, viewport);
                        cornerstone.resize(element, true);

                        cornerstoneTools.addStackStateManager(element, ['stack']);
                        cornerstoneTools.addToolState(element, 'stack', _self.stack);
                        // cornerstoneTools.mouseInput.enable(element);
                        // cornerstoneTools.mouseWheelInput.enable(element);
                        //cornerstoneTools.pan.activate(element, 2);
                        //cornerstoneTools.zoom.activate(element, 4);
                        //cornerstoneTools.stackScrollWheel.activate(element);
                        //cornerstoneTools.orientationMarkers.enable(element);

                       // _self.synchronizer.add(element);
                        //cornerstoneTools.stackPrefetch.enable(element);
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