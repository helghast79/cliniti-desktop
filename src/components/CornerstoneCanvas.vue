<template>
    
    <b-row align-v="stretch" class="viewports justify-content-center vh-100" @contextmenu.prevent="()=>false" @click.prevent="()=>false" @mousedown="()=>false">
        
        <!-- CANVAS Z -->
        <b-col  class="canvas-container justify-content-center p-1" cols="4" @contextmenu.prevent="()=>false" @click.prevent="()=>false" @mousedown="()=>false">
            <div ref="canvas-z" class="image-canvas" @contextmenu.prevent="()=>false">
            </div>
        </b-col>

        <!-- CANVAS Y -->       
        <b-col class="canvas-container justify-content-center p-1" cols="4" @contextmenu.prevent="()=>false" @click.prevent="()=>false" @mousedown="()=>false">
            <div ref="canvas-y" class="image-canvas" @contextmenu.prevent="()=>false">
            </div>
        </b-col>

        <!-- CANVAS X -->       
        <b-col class="canvas-container justify-content-center p-1" cols="4" @contextmenu.prevent="()=>false" @click.prevent="()=>false" @mousedown="()=>false">
            <div ref="canvas-x" class="image-canvas" @contextmenu.prevent="()=>false">
            </div>
        </b-col>

    </b-row>
        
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
    
    //import * as fs from 'tauri/api/fs'

    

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
    window.cornerstone = cornerstone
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
                loadProgress: '',
                imageIds:[]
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
            
console.log(cornerstone.getEnabledElements())
            
            cornerstoneTools.addTool(cornerstoneTools.ReferenceLinesTool);
            cornerstoneTools.setToolEnabled('ReferenceLines', {
                synchronizationContext: synchronizer,
            });
        },
        beforeDestroy () {
        },
        methods:{
            async getImageUrlFromFile(filepath){
               console.log('try read files')
                //const fileArrayBuffer = await fs.readBinaryFile(filepath)
                // const fileArrayBuffer = await fs.readFile(filepath)
                // //make an blob url for this file
                // const arrayBufferView = new Uint8Array(fileArrayBuffer);
                // const blob = new Blob([arrayBufferView]);
                // const urlCreator = window.URL || window.webkitURL;
                // return urlCreator.createObjectURL(blob);//blob:http://localhost:8080/23213121-123123123-12323123
            },
           
            async loadImage(url, dimension, synchronizer) {
                
                const _this = this;
                
                const imageUrl = `nifti:${url}#${dimension},t-0`;
  
                const ImageId = cornerstoneNiftiImageLoader.nifti.ImageId;
                const imageIdObject = ImageId.fromURL(imageUrl);

               
                    
                let canvas = this.$refs[`canvas-${dimension}`]

                cornerstone.enable(canvas)

                const image = await cornerstone.loadImage(imageUrl)
               
                var viewport = cornerstone.getDefaultViewportForImage( canvas, image );
                cornerstone.displayImage(canvas, image, viewport);
                //const enabledElment = cornerstone.getEnabledElement(canvas);
                //cornerstone.setViewport(canvas, viewport);
                cornerstone.resize(canvas, true);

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
                cornerstone.resize(this.$refs[`canvas-x`], false)
                cornerstone.resize(this.$refs[`canvas-y`], true)
                cornerstone.resize(this.$refs[`canvas-z`], true)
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
            },
            // displayMetaData: function (imageId) {
            //     const metaData = (type) => cornerstone.metaData.get(type, imageId);

            //     document.getElementById('columns').textContent = metaData('imagePixelModule').columns;
            //     document.getElementById('rows').textContent = metaData('imagePixelModule').rows;
            //     document.getElementById('numberOfFrames').textContent = metaData('multiFrameModule').numberOfFrames;
            //     document.getElementById('pixelSpacing').textContent = metaData('imagePlaneModule').columnPixelSpacing.toFixed(2) + ' / ' + metaData('imagePlaneModule').rowPixelSpacing.toFixed(2);
            //     document.getElementById('samplesPerPixel').textContent = metaData('imagePixelModule').samplesPerPixel;
            //     document.getElementById('photometricInterpretation').textContent = metaData('imagePixelModule').photometricInterpretation;
            //     document.getElementById('planarConfiguration').textContent = getPlanarConfiguration(metaData('imagePixelModule').planarConfiguration);
            //     document.getElementById('pixelAspectRatio').textContent = metaData('imagePixelModule').pixelAspectRatio;
            //     document.getElementById('bitsAllocated').textContent = metaData('imagePixelModule').bitsAllocated;
            //     document.getElementById('bitsStored').textContent = metaData('imagePixelModule').bitsStored;
            //     document.getElementById('highBit').textContent = metaData('imagePixelModule').highBit;
            //     document.getElementById('pixelRepresentation').textContent = getPixelRepresentation(metaData('imagePixelModule').pixelRepresentation);
            //     document.getElementById('windowCenter').textContent = metaData('voiLutModule').windowCenter;
            //     document.getElementById('windowWidth').textContent = metaData('voiLutModule').windowWidth;
            //     document.getElementById('rescaleIntercept').textContent = metaData('modalityLutModule').rescaleIntercept;
            //     document.getElementById('rescaleSlope').textContent = metaData('modalityLutModule').rescaleSlope;
            //     document.getElementById('minStoredPixelValue').textContent = metaData('imagePixelModule').smallestPixelValue;
            //     document.getElementById('maxStoredPixelValue').textContent = metaData('imagePixelModule').largestPixelValue;
            //     document.getElementById('timepoints').textContent = metaData('functional').timeSlices;
                
            //     function getPixelRepresentation(value) {
            //     return value === '0000H' ? '(unsigned)' : '(signed)'; 
            //     }

            //     function getPlanarConfiguration(value) {
            //     return (typeof value === 'undefined' ? 'unspecified' : (value === 0 ? '(pixel)' : '(plane)'));
            //     }
            // }

        }
    }

</script>





<style scoped lang="scss">
    .row{
        width:100%;
        margin: 10px 5px;
    }
    .image-canvas {
    width: auto;
    height: 100%;
    position: relative;
    }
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
