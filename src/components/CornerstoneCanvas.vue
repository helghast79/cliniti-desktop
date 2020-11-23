<template>
    <div class="">

        <div class="row md-layout-item md-gutter" @contextmenu.prevent="()=>false" @click.prevent="()=>false" @mousedown="()=>false">
            
            <p id="loadProgress">{{loadProgress}}</p>

            <!-- CANVAS X -->       
            <div class="md-layout-item md-size-50" @contextmenu.prevent="()=>false" @click.prevent="()=>false" @mousedown="()=>false">
                <div ref="canvas-x" class="image-canvas" @contextmenu.prevent="()=>false">
                </div>
            </div>

            <!-- CANVAS Y -->       
            <div class="md-layout-item md-size-50" @contextmenu.prevent="()=>false" @click.prevent="()=>false" @mousedown="()=>false">
                <div ref="canvas-y" class="image-canvas" @contextmenu.prevent="()=>false">
                </div>
            </div>

        </div>



        <div class="row md-layout-item md-gutter" @contextmenu.prevent="()=>false" @click.prevent="()=>false" @mousedown="()=>false">
            
            <!-- CANVAS Z -->       
            <div class="md-layout-item md-size-50" @contextmenu.prevent="()=>false" @click.prevent="()=>false" @mousedown="()=>false">
                <div ref="canvas-z" class="image-canvas" @contextmenu.prevent="()=>false">
                </div>
            </div>
        
        </div>

    </div>
</template>









<script>


    //import $ from 'jquery'
    
    // Cornerstone Libraries
    
    import * as cornerstone from 'cornerstone-core'
    import * as dicomParser from 'dicom-parser'

    import * as cornerstoneNiftiImageLoader from '@cornerstonejs/nifti-image-loader'

    import Hammer from 'hammerjs'
    import * as cornerstoneMath from 'cornerstone-math'
    import * as cornerstoneTools from 'cornerstone-tools'
    
    //import * as cornerstoneWebImageLoader from 'cornerstone-web-image-loader'
    //import * as cornerstoneWADOImageLoader from 'cornerstone-wado-image-loader'
    
    import * as fs from 'tauri/api/fs'

    const defaultNiftiFile = '/Users/helghast/Pictures/Medical Samples/niftis/sample_image.nii.gz'
    const defaultDicomFile = '/Users/helghast/Pictures/Medical Samples/dicom_sample'

    cornerstoneTools.external.Hammer = Hammer;
    cornerstoneTools.external.cornerstone = cornerstone;
    cornerstoneTools.external.cornerstoneMath = cornerstoneMath;
    cornerstoneNiftiImageLoader.external.cornerstoneMath = cornerstoneMath;
    cornerstoneNiftiImageLoader.external.cornerstone = cornerstone;

    cornerstone.registerImageLoader('nifti', cornerstoneNiftiImageLoader.nifti.loadImage)

    //dev mode
    //window.$ = $
    //window.cornerstone = cornerstone
    //window.cornerstoneMath = cornerstoneMath
    window.cornerstoneTools = cornerstoneTools
    //window.cornerstoneNiftiImageLoader = cornerstoneNiftiImageLoader
    //window.cornerstoneFileImageLoader = cornerstoneFileImageLoader
    //window.cornerstoneWADOImageLoader = cornerstoneWADOImageLoader
    //window.dicomParser = dicomParser

    export default {
        name: 'Viewer',
        data () {
            return {
                baseUrl: 'http://localhost:8080',
                isInitLoad: true,
                loadProgress: ''
            }
        },
        async mounted () {
            const url = await this.getImageUrlFromFile(defaultNiftiFile)
            
            cornerstoneTools.init()

            // Create the synchronizer
            const synchronizer = new cornerstoneTools.Synchronizer(
                // Cornerstone event that should trigger synchronizer
                'cornerstonenewimage',
                // Logic that should run on target elements when event is observed on source elements
                cornerstoneTools.updateImageSynchronizer
            )

            await this.loadImage(url, 'z', synchronizer);
            await this.loadImage(url, 'x', synchronizer);
            await this.loadImage(url, 'y', synchronizer);
            

            
            cornerstoneTools.addTool(cornerstoneTools.ReferenceLinesTool);
            cornerstoneTools.setToolEnabled('ReferenceLines', {
                synchronizationContext: synchronizer,
            });
        },
        beforeDestroy () {
        },
        methods:{
            async getImageUrlFromFile(filepath){
                const fileArrayBuffer = await fs.readBinaryFile(filepath)
                //make an blob url for this file
                const arrayBufferView = new Uint8Array(fileArrayBuffer);
                const blob = new Blob([arrayBufferView]);
                const urlCreator = window.URL || window.webkitURL;
                return urlCreator.createObjectURL(blob);//blob:http://localhost:8080/23213121-123123123-12323123
            },
            async loadImage(url, dimension, synchronizer) {
                
                const _this = this;
                
                const imageUrl = `nifti:${url}#${dimension},t-0`;
  
                const ImageId = cornerstoneNiftiImageLoader.nifti.ImageId;
                const imageIdObject = ImageId.fromURL(imageUrl);

                console.log(imageIdObject)
                    
                let canvas = this.$refs[`canvas-${dimension}`]
                cornerstone.enable(canvas)

                const image = await cornerstone.loadAndCacheImage(imageUrl)
                    //console.log(image);
                    var viewport = cornerstone.getDefaultViewportForImage( canvas, image );
                    cornerstone.displayImage(canvas, image, viewport);
                    synchronizer.add(canvas)
                    _this.initCanvasTools(imageIdObject, dimension);
                
                //}, err => { alert(err); })
                
                // cornerstone.events.addEventListener( "cornerstoneimageloadprogress", event => {
                //     const eventData = event.detail;
                //     _this.loadProgress =  eventData.percentComplete < 100 ? `Loading: ${ eventData.percentComplete }%` : '' ;
                // });

                return image
            },
            initCanvasTools(imageIdObject, dimension) {
                
                let canvas = this.$refs[`canvas-${dimension}`]
                this.isInitLoad = false;
                

                const numberOfSlices = cornerstone.metaData.get('multiFrameModule', imageIdObject.url).numberOfFrames;
                
                
                const stack = {
                    currentImageIdIndex: imageIdObject.slice.index,
                    imageIds: Array.from(Array(numberOfSlices), (_, i) => `nifti:${imageIdObject.filePath}#${imageIdObject.slice.dimension}-${i},t-0`)
                };
               

               

                cornerstoneTools.addStackStateManager(canvas, ['stack', 'Crosshairs']);
                cornerstoneTools.addToolState(canvas, 'stack', stack);

                
                cornerstoneTools.addTool(cornerstoneTools.StackScrollMouseWheelTool);
        
                cornerstoneTools.setToolActive('StackScrollMouseWheel', { });

                //cornerstoneTools.addTool(cornerstoneTools.CrosshairsTool);
                //cornerstoneTools.setToolActive('Crosshairs', {
                //mouseButtonMask: 1,
                // synchronizationContext: synchronizer,
                //});
            },
            /*
            * Window Resize
            *
            */
            listenForWindowResize: function () {
                this.$nextTick(function () {
                    window.addEventListener('resize', this.debounce(this.onWindowResize, 100))
                })
            },
            onWindowResize: function () {
                cornerstone.resize(this.$refs.canvas, true)
            },
            /*
            * Utility Methods
            *
            */
            debounce: function (func, wait, immediate) {
                var timeout
                return function () {
                    var context = this
                    var args = arguments
                    var later = function () {
                    timeout = null
                    if (!immediate) func.apply(context, args)
                    }
                    var callNow = immediate && !timeout
                    clearTimeout(timeout)
                    timeout = setTimeout(later, wait)
                    if (callNow) func.apply(context, args)
                }
            }

        }
    }

</script>





<style scoped >
.row{
    width:100%;
    margin: 10px 5px;
}
.image-canvas {
  width: 100%;
  height: 100%;
}
#loadProgress {
    font-size: 20px;
    width: 100%;
    text-align: left;
    margin-left: 15px;
    padding:10px;
}
</style>
