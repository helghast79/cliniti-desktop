<template>
    
  <div  class="niviewer" @dragenter.prevent @dragover.prevent @drop.prevent="drop"  oncontextmenu="return false" unselectable='on' onselectstart='return false;'
      onmousedown='return false;'>
   
    <div 
        ref="canvas"
        style="width: 100%; height: calc(100vh - 65px);"
        oncontextmenu="return false"
    
    ></div>

  </div>
</template>






<script>

  import { mapState } from 'vuex';
  //import $ from 'jquery'
  // import slider from 'bootstrap-slider'
  
  import Hammer from "hammerjs";
  import dicomParser from "dicom-parser";
  import * as cornerstone from "cornerstone-core";
  import * as cornerstoneMath from "cornerstone-math";
  import * as cornerstoneWADOImageLoader from "cornerstone-wado-image-loader";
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
  //window.$ = $


  // Externals
  //cornerstoneWADOImageLoader.external.cornerstone = cornerstone;
  //cornerstoneWADOImageLoader.external.dicomParser = dicomParser;
  cornerstoneNIFTIImageLoader.external.cornerstone = cornerstone;
  const ImageId = cornerstoneNIFTIImageLoader.nifti.ImageId;
  cornerstoneNIFTIImageLoader.nifti.streamingMode = true;

  const synchronizer = new cornerstoneTools.Synchronizer("cornerstonenewimage", cornerstoneTools.updateImageSynchronizer);

  cornerstoneTools.external.cornerstoneMath = cornerstoneMath;
  cornerstoneTools.external.cornerstone = cornerstone;
  cornerstoneTools.external.Hammer = Hammer;

  import segCodes from '@/assets/js/segCodes.js'
 




export default {
  name:'NiViewer',
  components:{
   
  },
   data(){
    return {
        loaded: false,
        dataset: {}
    }
  },
  created() {
   cornerstoneTools.init({
      globalToolSyncEnabled: true
    });

   

   
   
  },
  destroyed() {
  },
  mounted(){

    window.addEventListener('keydown', (e)=>{
        var key = e.which || e.keyCode;
        if (key === 17) {
        this.ctrOn();
        }
    })
    window.addEventListener('keyup', (e)=>{
        var key = e.which || e.keyCode;
        if (key === 17) {
        this.ctrOff();
        }
    })

    // Enable Canvas
    this.canvas = this.$refs.canvas;
    cornerstone.enable(this.canvas)//, {
    // //  renderer: "webgl"
    // //});

    //cornerstoneTools.init()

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
  

  },
  computed: {
    // ...mapState({
    //   windowWidth: state => state.app.width || window.innerWidth,
    //   windowHeight: state => state.app.height || window.innerHeight
    // })
  },
  watch: {
    // windowWidth(newValue, oldValue) {
       
    //   this.handleResize({
    //     width: newValue,
    //     height: this.windowHeight
    //   })
    // },
    // windowHeight(newValue, oldValue) {
    //   this.handleResize({
    //     width: this.windowWidth,
    //     height: newValue
    //   })
    // },
  },
  methods:{
   ctrOn(){
        cornerstoneTools.setToolPassive('StackScrollMouseWheel')
        cornerstoneTools.setToolActive('ZoomMouseWheel', {})

        cornerstoneTools.setToolPassive("Pan"); 
        cornerstoneTools.setToolActive("Wwwc", { mouseButtonMask: 1 }); 
   },
   ctrOff(){
        cornerstoneTools.setToolPassive('ZoomMouseWheel')
        cornerstoneTools.setToolActive('StackScrollMouseWheel', {})

        cornerstoneTools.setToolPassive("Wwwc"); 
        cornerstoneTools.setToolActive("Pan", { mouseButtonMask: 1 }); 
   },
    // handleResize({ width, height }){
    //   fitToScreen()
    //   if( window.thectx.canvas ){
    //     centerImageAndFitToAvailableSpace()
    //   }
    // },
   
    drop(event) {
       
        let _self = this
        let dropFiles = event.dataTransfer.files
        
        if(dropFiles && dropFiles.length){
            dropFiles.forEach(file => {
                //console.log(file)
                
                var reader = new FileReader();
                
                reader.onload = function(e) {
                    var contents = e.target.result;
                   
                    const arrayBufferView = new Uint8Array(contents);
                   
                    const blob = new Blob([arrayBufferView]);
                    const urlCreator = window.URL || window.webkitURL;
                    let imageUrl = urlCreator.createObjectURL(blob);
                    
                    const imageIdObject = ImageId.fromURL(`nifti:${imageUrl}` );
                    

                    _self.dataset.imageId = imageIdObject.url;
                    //window.imageId = imageIdObject.url;
                    let canvas = _self.$refs.canvas

                     
                    try {
                        cornerstone.loadAndCacheImage(imageIdObject.url).then(function(image) {
window.imageIdObject = imageIdObject
window.cornerstone = cornerstone
                            const numberOfSlices = cornerstone.metaData.get('multiFrameModule', imageIdObject.url).numberOfFrames;
                            
                            const stack = {
                                currentImageIdIndex: imageIdObject.slice.index,
                                imageIds: Array.from(Array(numberOfSlices), (_, i) => `nifti:${imageIdObject.filePath}#${imageIdObject.slice.dimension}-${i},t-0`)
                            };

                            const viewport = cornerstone.getDefaultViewportForImage(canvas, image);
                           
                            cornerstone.displayImage(canvas, image, viewport);
                            cornerstone.resize(canvas, true);

                            // Set the stack as tool state
                            cornerstoneTools.addStackStateManager(canvas, ["stack", 'Crosshairs']);
                            cornerstoneTools.addToolState(canvas, "stack", stack);
                           
                    }, function(err) {
                        throw err;
                        alert(err);
                    });
                    } catch(err) {
                        throw err;
                        alert(err);
                    }



                }
                reader.readAsArrayBuffer(file)

            });
        
        }
    },
    

  }
}
</script>









<style lang="scss">
  @import 'bootstrap-slider/src/sass/bootstrap-slider.scss';
  .viewPort-slider{
    width: 15px;
    max-width: 15px;
    background-color: #333;
    right: 0px;
    padding: 0px;
    margin: 0;
  }
  #viewportCol{
    margin: 0 0 0 15px;
  }
  #wrapper{
    position:absolute;
    top:55px;
    bottom:0;
    //height: calc(100vh - 56px)!important; //not necessary with container element
  }
  .hidden-input{
    width:0;
    opacity:0;
    height:0;
    position: absolute;
  }
 
  #bg_canvas, #pr_canvas, #vis_canvas{
      cursor: url('/paintCursor.png') 16 16, auto;
      position: absolute;
      top: 0;
      //left: 0px;
      //border: 1px solid rgb(134, 205, 247);
      //width: 0px;
      //height: 0px;
      transform: rotate(0deg);
      //background-color: darkgoldenrod;
  }
  #vis_canvas {
      image-rendering: pixelated;
  }
  #UnseenCanvas, #UnseenCanvasThr, #UnseenCanvasMask, #UnseenCanvasVis {
    /* image-rendering: pixelated; */
    /* position: absolute; */
    top: 0px;
    left: 0px;
    width: 0px;
    height: 0px;
    /* opacity: 0; */
  }



  /* application navbar in header */
.main-navigaton-menu-ohif-viewer#nav-ohif-viewer{
  padding:10px 15px 0px 15px;
  background-color: transparent;
  border-bottom: 0px solid transparent;
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  margin: 0;
  z-index: 10000;
  justify-content: start;
  padding: 7px 15px 0px 15px;
}
#nav-ohif-viewer .nav-logo{
  margin-right: 60px;
  padding-top: 5px;
}
#nav-ohif-viewer .nav-links{
    padding-top: 5px;
    height: 43px;
}
#nav-ohif-viewer .nav-logo .main-logo{
    border: 2px solid #20a5d7!important;
    border-radius: 10px!important;
    margin-top: 0!important;
    background-color: white;
    height: 27px!important;
}
#nav-ohif-viewer .nav-link{
  color: #9bcff9!important;
}
#nav-ohif-viewer .nav-link:hover{
  color: #ffffff!important;
}
#nav-ohif-viewer .dropdown-menu{
  background-color: black;
  border: 1px solid #20a5d7;
  border-radius: 10px;
  color: #20a5d7;
}
#nav-ohif-viewer .dropdown-menu .dropdown-item{
  color: #9bcff9;
}
#nav-ohif-viewer .dropdown-menu .dropdown-item:hover{
  color: white!important;
  background-color: transparent!important;
}
#nav-ohif-viewer .dropdown-menu .dropdown-divider{
  border-top: 1px solid #20a5d7!important;
}
#nav-ohif-viewer .dropdown-menu .dropdown-header{
  text-align: center;
  color: white;
}
.fade.in:not(.show) {
      opacity: 1!important;
    }

.main-navigaton-menu-ohif-viewer img.main-logo{
  height: 30px;
}
.main-navigaton-menu-ohif-viewer .nav-link{
  margin-right: 0;
}


.inactive {
    display: none!important;
}








/* Info bar */
#upperLeftInfoBar{
    top: 60px;
    left: 265px;
    position: absolute;
    z-Index:99;
    color:rgb(255,0,0);
    user-select: none;
    -moz-user-select: none;
    -khtml-user-select: none;
    -webkit-user-select: none;
    -o-user-select: none;
    pointer-events: none;
}






/* Toolbar */
.ToolbarRow {
    background-color: black;
    border-bottom: 1px solid #20a5d7;
    color: rgb(155, 207, 249);
    flex: 0 0 auto;
    height: 78px;
    position: absolute;
    top: 50px;
    transition: height .3s ease;
    width: 100%;
    display: flex;
    align-items: center;
    z-index: 100;
    padding: 10px 10px 10px 10px;
}

html{
    background-color: black!important;
}

header nav{
    background-color: black!important;
}
main{
    background-color:  black;
    /* margin-top:50px!important; */
    height: 100%;
    width: 100%;
    margin: 0;
    padding: 0;
    box-sizing: border-box;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    font-family: Roboto,OpenSans,HelveticaNeue-Light,Helvetica Neue Light,Helvetica Neue,Helvetica,Arial,Lucida Grande,sans-serif;
}

.big-checkbox {
    height: 25px;
    width: 25px;
}



:-webkit-full-screen {
    background-color: rgb(41, 41, 41);
    }
    /* Firefox syntax */
    :-moz-full-screen {
    background-color: rgb(41, 41, 41);
    }
    :-ms-fullscreen {
    background-color: rgb(41, 41, 41);
    }
    :fullscreen {
    background-color: rgb(41, 41, 41);
    }

    /* Modal Stuff */

    .modal {
        display: none; /* Hidden by default */
        position: fixed; /* Stay in place */
        z-index: 1100; /* Sit on top */
        padding-top: 5vh; /* Location of the box */
        left: 0;
        top: 0;
        width: 100vw; /* Full width */
        height: 100vh; /* Full height */
        /* Enable scroll if needed */
        background-color: rgb(0,0,0); /* Fallback color */
        background-color: rgba(0,0,0,0.4); /* Black w/ opacity */
    }

    /* Modal Content */
    .modal-content {
    background-color: hsl(0, 0%, 100%);
    margin: auto;
    padding: 20px;
    padding-left: 40px;
    border: 3px solid #888;
    width: 80%;
    height: 80%;
    overflow: auto;
    }

    /* The Close Button */
    .close {
    color: #aaaaaa;
    float: right;
    font-size: 28px;
    font-weight: bold;
    }

    .close:hover,
    .close:focus {
    color: #000;
    text-decoration: none;
    cursor: pointer;
    }

    #bg_canvas {
        image-rendering: auto;
    }
    #pr_canvas {
        image-rendering: pixelated;
        opacity: 0.7;
    }
    #vis_canvas {
        image-rendering: pixelated;
    }

    body{
        /* background: rgb(134, 161, 125); */
        background: rgb(41, 41, 41)!important;
        /* font-family: 'Times New Roman', Times, serif; */
        overflow: hidden;
    }

    h2{
        z-index: 9999999999999;
        color: rgb(155, 171, 216);
        font-size: 5px;
        float: right;
        position: relative;
        left: 3px;
        top: 14px;
    }


    button{
        border: 1px solid rgb(121, 159, 182);
        border-radius: 5px 5px 5px 5px;
        margin: 2px;
        padding: 2px;
        transition-duration: 0.1s;
        background-color: rgb(32, 32, 32);
        color:rgb(196, 196, 196)
    }
    button:hover {
        background-color: rgb(7, 109, 104);
        cursor: pointer;
    }

    .modalButton{
        border: 1px solid rgb(0, 0, 0);
        border-radius: 5px 5px 5px 5px;
        margin: 1px;
        padding: 1px;
        transition-duration: 0.1s;
        background-color: rgb(235, 235, 235);
        color:rgb(39, 3, 68)
    }
    .modalButton:hover {
        background-color: rgb(191, 255, 252);
    }






    .toolbar-slider {
      // -webkit-appearance: slider-vertical;
      // width: 15px;
      // height: 100%;
      // outline: none;
      // background: none;
      // background-color: #9a905d;
        -webkit-appearance: none;
        position: absolute;
        transform: rotate(270deg);
        right: -46%;
        top:50%;
        width: 100%;
        height: 15px;
        outline: none;
        background: none; /* none; */
        border-radius: 20px 20px 20px 20px;
        opacity: 0.7;
        //transition: opacity .1s;
        z-index: 100;
    }

    .toolbar-slider:hover {
        opacity: 1;
        background: rgba(255, 255, 255, 0.1);
        cursor: pointer;
    }


    .toolbar-slider::-webkit-slider-thumb {
        -webkit-appearance: none;
        appearance: none;
        width: 30px;
        height: 15px;
        background: rgb(0, 255, 242);
        cursor: pointer;
        border-radius: 20px 20px 20px 20px;
    }
    .toolbar-slider::-moz-range-thumb {
        width: 30px;
        height: 15px;
        background: rgb(0, 255, 242);
        cursor: pointer;
        border-radius: 20px 20px 20px 20px;
    }


    .clickableImage {
        opacity: 0.7;
        transition: opacity 0.1s;
    }
    .clickableImage:hover {
        opacity: 1;
        cursor: pointer;
    }

    .clickable:hover {
        cursor: pointer;
        background-color: rgb(0, 255, 242,0.1);
    }
    .pointerCursor{
        cursor: pointer;
    }

    label:hover{
        cursor: pointer;
    }

    .inputfile {
        /* To make the original "choose file" to disappear */
        width: 0.1px;
        height: 0.1px;
        opacity: 0;
        overflow: hidden;
        position: absolute;
        z-index: -1;
    }

    .labelForInputFile{
        /* current file loader button */
        top: 10px;
        left: 10px;
        position: absolute;
        font-size: 1.5em;
        font-weight: 700;
        color: rgb(0, 0, 0);
        background-color: rgb(82, 179, 166);
        
        display: inline-block;
        padding:3px;
        border: 1px solid rgb(180, 255, 245);
        border-radius: 5px 5px 5px 5px;
    }
    .labelForInputFile:hover {
        background-color: rgb(147, 255, 250);
        cursor: pointer;
    }




    // #myRange{
    //     transition: right .3s ease;
    // }
    #seg-layers-control-div{
        position: relative;
        overflow-y: auto;
        padding: 6px 0;
    }
    #seg-layers-div{
        position: relative;
        overflow-y: auto;
        border-top: 1px solid #9bd0f9;
        overflow-x: hidden;
        height: calc(100vh - 320px);
        margin-right: -5px;
        margin-left: -5px;
        align-content: baseline;
        border: 1px solid darkgray;
        padding: 6px;
    }
    .seg-layers{
        position: relative;
        padding: 5px;
        height: 36px;
        border: 1px solid #00aeee;
        margin-top: 5px;
        width: 100%;
    }
    .seg-layers.selected{
        border: 2px solid #9bd0f9;
        background-color:#00aeee;
        color: black;
    }
    .seg-layers .seg-clear{
        position: absolute;
        right: 32px;
        cursor: pointer;
    }
    .seg-layers .seg-delete{
        position: absolute;
        right: 6px;
        cursor: pointer;
    }
    .seg-layers .mask-value-div{
        position: absolute;
        margin-left: -6px;
        margin-right: 1px;
        padding: 5px;
        width: 100%;
        height: 100%;
    }
    .seg-layers .mask-value-div .mask-value{
        color: white;
        font-weight: bold;
        position: absolute;
        left: 53px;
        font-size: 24px;
        cursor: pointer;
    }
    .seg-layers.selected .mask-value-div .mask-value{
        color:black;
    }
    .seg-layers .mask-value-div .seg-color{
        position: absolute;
        height: 68%;
        width: 40px;
        border: 1px solid white;
        background-color: rgb(0, 75, 135);
        left: 5px;
    }
    .seg-layers .color-picker{
        opacity:0;
        width: 100%;
        height:100%;
        padding: 0;
        margin:0;
        border: 0px solid transparent;
        cursor:pointer;
    }

    .seg-layers .segmentation-labels{
        position: absolute;
        left: 80px;
        right: 55px;
        cursor:pointer;
    }
    .seg-layers .segmentation-labels span {
        height: 30px;
        overflow: hidden;
        padding: 2px 5px;
        margin: 0px 4px;
        text-overflow: ellipsis;
        font-size: 10px;
        text-align: center;
    }
    .seg-layers .segmentation-labels .seg-select-type{
        color:white;
    }
    .seg-layers .segmentation-labels .seg-select-type:hover, .seg-layers .segmentation-labels .seg-select-type:focus{
        color:black;
    }

    .toolbar-options-title{
        font-size: 17px;
        text-align: center;
    }
    .toolbar-segs-title{
        font-size: 17px;
        text-align: center;
    }
    // .segmentation-toolbar-right{
    //     position: absolute;
    //     top: 4px;
    //     right:8px;
    // }
    // .segmentation-toolbar-left{
    //     position: absolute;
    //     top: 4px;
    //     left:8px;
    // }
    .btn-xs {
      padding: 0.05rem .6rem;
      font-size: .8rem;
      line-height: 1.3;
      border-radius: .4rem;
  }
    .btn-xxs{
        padding: 2px 3px;
        font-size: .7rem;
        line-height: 1.1;
        border-radius: .3rem;
    }

    .tooltip.in, .tooltip.show {
        opacity: 1!important;
        padding-top:2px;
    }

    .tooltip-main.in{
        opacity:1;
        z-index: 1000;
        top: 24px!important;

    }
    .tooltip-inner {
        background-color: #cccccc !important;
        color: black ;
        padding:10px;
        border: 2px solid white!important;
        }
    .tooltip .tooltip-arrow {
        border-bottom: 13px solid #cccccc !important;
    }
    .tooltip-arrow {
        position: absolute;
        width: 10px;
        height: 14px;
        border-color: transparent;
        border-style: solid;
    }
    .tooltip .arrow::before {
        bottom: 4px!important;
        border-bottom-color: white!important;
    }
    .tooltip.bottom .tooltip-arrow {
        top: -10px;
        left: 50%;
        margin-left: -7px;
        border-width: 0px 7px 7px;
        border-bottom: 9px solid white!important;
    }
    
    
    .toolbar-toggle-btn{
        cursor: pointer;
    }
    .toolbar-control-button{
        color: #20a5d7;
    }
    .toolbar-control-button.color-black{
        color: black;
    }
    .toolbar-control-button.color-white{
        color: white;
    }

    .nav-links-right{
        position: absolute;
        right: 0;
        display: flex;
    }
    .nav-links-right .nav-item{
        cursor:pointer;
    }

    #saveSegmentationModal{
        z-index:2000;
    }
    .seg-load{
       cursor:pointer;
    }
    .seg-load.selected{
        color: white;
        background-color: #007bff;
    }
    .seg-load:hover{
        color: white;
        background-color: #007bff;
    }
    .seg-load.selected:hover{
        color: white;
        background-color: #0066d3;
    }
    #segmentationTypes{
        z-index: 9999999;
    }
    #segmentationTypes .modal-dialog{
        max-width: 1600px!important;
        height: 85%!important;
    }
    #segmentationTypes .modal-body{
        padding:0 10px;
        height: calc(100% - (50px + 50px));
        overflow: hidden;
    } 
    #segmentationTypes .seg-types-modal-content{
       padding: 0;
       width:85%;
       height: 100%;
       overflow-x: hidden;
    }
    #segmentationTypes .modal-header, #segmentationTypes .modal-footer{
        padding: 5px;
        height: 50px;
    }
    #segmentationTypes .search-row{
        height: 80px;
    }
  
    #segmentationTypes .modal-body .type-row{
        height: calc(100% - (25px));
        padding: 5px;
    }
    #segmentationTypes .modal-body .type-row .type-column{
        overflow: auto;
        height: calc(100% - (40px));
        margin-top: 10px;
    }
    #segmentationTypes .list-group-item:hover{
        background-color: #54a6ff;
        color:white;
        cursor:pointer;
    }
    #segmentationTypes .list-group-item.selected{
        background-color: #007aff;
        color: white;
    }
    #segmentationTypes .list-group-item.disabled{
        display:none;
    }
    #segmentationTypes .seg-footer{
        position: absolute;
        left: 0;
        margin-left: 10px;
        margin-top: 2px;
    }
    #segmentationTypes .btn-close{
        font-size: 30px;
        margin-right: 10px;
        cursor: pointer;
        font-weight: bold;
        line-height: 30px;
    }
 
    #minThrText{
        position: absolute;
        top: 24px;
        left: 10px;
        width: calc(50% - 15px);
        height: 25px;
    }
    #maxThrText{
        position: absolute;
        top: 24px;
        left: calc(50% + 10px);
        width: calc(50% - 20px);
        height: 25px;
    }
    #sliderThr{
        position: absolute;
        top: 0;
        width: calc(100% - 25px);
    }
    #threshold-input-container{
        margin-bottom: 60px;
    }
    .pointer-size-container, .mask-opacity-container{
        margin-bottom: 25px;
    }
    #slidePointerSizeText, #slideMaskOpacityText, #sliderThr{
        position: absolute;
        top: 0;
        width: calc(100% - 20px);
    }

    #wrapper .vtk-view{
        z-index: 99;
        position: absolute;
        top: 0px;
        left: 0px;
    }
    #wrapper .vtk-view .close_vtk{
        border-radius: 40px;
        position: absolute;
        top: 5px;
        right: 10px;
        color: black!important;
        /* border: 2px solid #05aeec; */
        margin: 0;
        padding: 0;
        height: 30px;
        width: 30px;
        text-align: center;
        background: rgba(200,200,200,1);
    }
    #wrapper .vtk-view .close_vtk span{
        font-size: 30px;
        color: black;
        cursor: pointer;
        text-shadow: 0px 0px 4px white;
        line-height: 18px;
        position: absolute;
        top: 1px;
        right: 4px;
    }
    #preview-wrapper{
        position: relative;
        width: 100%;
        margin: 0;
        padding: 0;
        border: 2px solid;
        border-radius: 12px;
    }
    #preview-wrapper .vtk-view{
        z-index: 9999999;
        padding: 2px;
        /* position: absolute;
        top: 0px;
        left: 0px; */
    }
    #preview-wrapper .vtk-view .close_vtk{
        border-radius: 40px;
        position: absolute;
        top: 5px;
        right: 10px;
        color: black!important;
        border: 2px solid #05aeec;
        margin: 0;
        padding: 0;
        height: 29px;
        width: 29px;
        text-align: center;
        background: rgba(200,200,200,1);
    }
    #preview-wrapper .vtk-view .close_vtk span{
        font-size: 30px;
        color: black;
        cursor: pointer;
        text-shadow: 0px 0px 4px white;
        line-height: 18px;
        position: absolute;
        top: 0px;
        right: 3px;
    }
    #preview-wrapper .vtk-view canvas{
        border-radius: 10px;
    }
    #nifti-image-container{
        display:none;
    }
    .seg-to-mesh-progress{
        position: absolute; /* Sit on top of the page content */
        display: none; /* Hidden by default */
       
    }
    .seg-to-mesh-progress.show{
        display: block!important;
    }
    #seg-to-mesh-progress-overlay{
        width: 100%; /* Full width (cover the whole page) */
        height: 100%; /* Full height (cover the whole page) */
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background-color: rgba(0, 0, 0, 0.94); /* Black background with opacity */
        z-index: 2000; /* Specify a stack order in case you're using a different order for other elements */
    }
    #seg-to-mesh-progress-text{
        font-size: 15px;
        height: 100%;
        width: 100%;
        margin-top: 33%;
        text-align: center;
        z-index: 2001;
    }
    .toast-container-outer{
        position: absolute;
        height: 0%;
        z-index: 101;
        width: 100%;
    }
    .toast-container-inner{
        position: relative;
        top: 5px;
        width: 100%;
        padding: 5px;
    }
    .toast-progress-meter-value-holder{
        height: 25px;
        border: 1px solid #05aeec;
        border-radius: 5px;
        width: 100%;
        margin: 5px;
    }
    .toast-progress-meter-label{
        color: black;
        position: absolute;
        top: 61px;
        font-size:15px;
        font-weight: bold;
        text-align: center;
        width: 100%;
    }
    .toast-progress-meter-value{
        background-color: #05aeec;
        height: 100%;
    }
    .ai-model-menu-item.ready{
        color:rgb(4, 206, 4)!important;
    }
   
    /* .ai-mini-model{
        display:none;
        position: absolute;
        top: 5px;
        right: 12px;
        width: 30%;
        min-width: 200px;
        max-width: 400px;
        background-color: black;
        color: #05aeec;
        z-index: 10;
        border: 1px solid #05aeec;
        padding: 10px;
    }
    .ai-mini-model.show{
        display:block;
    }
    .ai-mini-model-header{
        border-bottom: 1px solid #05aeec;
        margin-left: -10px;
        margin-right: -10px;
    }
    .ai-mini-model-header p{
        margin: 0 10px;
    } */
   .ai-progress-meter{
       width: 100%;
       margin-top: 10px;
       display:none;
   }
   .ai-progress-meter .ai-progress-meter-value-holder{
        height: 24px;
        border: 1px solid #05aeec;
        border-radius: 5px;
        width: 100%;
        margin: 0px;
        position: relative;
        overflow: hidden;
    }
    .ai-progress-meter .ai-progress-meter-value-holder .ai-progress-meter-label{
        color: white;
        position: absolute;
        top: 0;
        font-size: 15px;
        text-align: center;
        width: 100%;
    }
    .ai-progress-meter .ai-progress-meter-value-holder .ai-progress-meter-value{
        background-color: #05aeec;
        height: 100%;
        width: 0;
    }
    .ai-standard{
        display:none;
        margin-top:15px;
    }
    .slider.slider-horizontal .tooltip{
      -ms-transform: translateX(-50%);
      transform: translateX(-50%);
    }
    #toolbar-left .slider{
        margin-left: 5px;
        margin-right: 0px;
    }
    #toolbar-left .slider-selection {
        background: #00aeed;
    }
    .sliceAiThrGroup{
        position: absolute;
        top: 30px;
        width: calc(50% - 15px);
    }
    .sliceAiThrGroup.min-input{
        left: 5px;
    }
    .sliceAiThrGroup.max-input{
        right: 5px;
    }
    #minSliceAiThrText, #maxSliceAiThrText{
        padding: 0px 5px;
        height: 30px;
    }
    .sliceAiThrGroup .append-btn{
        padding: 0px 5px;
        height: 30px;
        margin: 0;
    }
    #sliderSliceThr{  /* id is created when slider is initialized in .js  from #sliceThr */
        position: absolute;
        top: 0;
        width: calc(100% - 10px);
    }
    #slice-ai-threshold-input-container{
        margin-bottom: 50px;
    }
    .ai-predict-btn{
        font-size: 13px;
        padding: 4px 8px;
    }
    .mini-control-btn{
        color: #9bcff9;
        background-color: transparent;
    }
    .mini-control-btn:hover{
        color: white;
        background-color: transparent;
    }
    #toolbar-right label, #toolbar-left label {
        font-size: 14px;
    }
    #toolbar-right .fa-2x, #toolbar-left .fa-2x{
        font-size: 1.6em;
    }
    .ai-deep-grow{
        display:none;
    }
    .ai-deep-grow-title{
        font-size: 16px;
    }
</style>
