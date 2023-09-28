<template>
  <div class="niviewer" @dragover="dragover" @dragleave="dragleave" @drop="drop">
    

    <div id="upperLeftInfoBar"></div>

   

    <b-container id="wrapper" fluid>
      <b-row class="h-100">
        
        <!-- <NiViewerLeftToolbar></NiViewerLeftToolbar> -->
       
        
        <b-col id="viewportCol" class="p-0 mr-0" >
           <b-row class="m-0 h-100" >
              <b-col class="viewPort" id="viewport" @mousewheel.prevent="visCanvasMouseWheel" >
                 
                    <div id="draggableCanvas" style="position:absolute;">
                        <canvas ref="vue_UnseenCanvasThr" id = "UnseenCanvasThr" width="512" height="512"></canvas>
                        <canvas ref="vue_UnseenCanvas" id = "UnseenCanvas" width="512" height="512"></canvas>
                        <canvas ref="vue_UnseenCanvasMask" id = "UnseenCanvasMask" width="512" height="512"></canvas>
                        <canvas ref="vue_UnseenCanvasVis" id = "UnseenCanvasVis" width="512" height="512"></canvas>
                        <canvas ref="vue_bg_canvas" id = "bg_canvas" width="512" height="512"></canvas>
                        <canvas ref="vue_pr_canvas" id = "pr_canvas" width="512" height="512"></canvas>
                        <canvas ref="vue_vis_canvas" id = "vis_canvas" width="512" height="512"
                            
                            @mouseup="visCanvasMouseUp"
                            @mouseenter="visCanvasMouseEnter"
                            @mouseleave="visCanvasMouseLeave"
                            @mousedown.prevent="visCanvasMouseDown"
                            @mousemove="visCanvasMouseMove"
                        >
                        </canvas>
                    </div>
               
              </b-col>
              <b-col class="viewPort-slider">
                <input type="range" class="toolbar-slider" id="myRange">
              </b-col>

            </b-row>
        </b-col>

        
         <NiViewerRightToolbar></NiViewerRightToolbar>
        

      </b-row>
    </b-container>

   

    <div id="templateSegLayer" style="display:none">
        <div id="div$$" class="d-flex align-items-center seg-layers" data-seg-number="$$">
            <div id="divSibling$$" class="d-flex align-items-center none mask-value-div">
                <div id="checkbox$$" class="mask-value" title="Mask value">
                    $$
                </div>
                <div class="seg-color">
                  <input type="color" id="colorpicker$$" class="color-picker">  
                </div>

                <div class="segmentation-labels d-flex flex-row justify-content-around align-items-center" style="display:none!important">
                    <div class="d-inline-flex align-items-center btn btn-xxs btn-link seg-select-type" ><i class="fas fa-edit"></i></div>
                    <span class="d-inline-flex flex-fill align-items-center" id="type$$-text"></span>
                    <span class="d-inline-flex flex-fill align-items-center" id="subtype$$-text"></span>
                    <span class="d-inline-flex flex-fill align-items-center" id="modifier$$-text"></span>
                    <input type="hidden" class="form-control" id="type$$-value">
                    <input type="hidden" class="form-control" id="subtype$$-value">
                    <input type="hidden" class="form-control" id="modifier$$-value">
                </div>
              
            </div>

            <div class="btn btn-xxs btn-outline-light seg-clear">
                <i class="fas fa-eraser"></i>
            </div>
            
            <div class="btn btn-xxs btn-outline-light seg-delete">
                <i class="fas fa-trash"></i>
            </div>

        </div>
    </div>


  </div>
</template>






<script>

  import { mapState } from 'vuex'
  import $ from 'jquery'
  const mathjs = require('mathjs')
  const fs = require('fs')
 
  // import slider from 'bootstrap-slider'



  import segCodes from '@/assets/js/segCodes.js'
 
  window.$ = $
  window.NiViewer = null
  window.mathjs = mathjs

  import NiViewerLeftToolbar from '@/components/NiViewerLeftToolbar'
  import NiViewerRightToolbar from '@/components/NiViewerRightToolbar'

 //const medImgReader = new window['med-img-reader'] //probably not needed

export default {
  name:'NiViewer',
  components:{
    NiViewerLeftToolbar,
    NiViewerRightToolbar
  },
  props:{
      filePath: String
  },
   data(){
    return {
     sliderMax: 0,
     sliderMin: 0,
     sliderValue: 0
    }
  },
  created() {
    
  },
  destroyed() {
    // window.removeEventListener('keydown', this.keyDownMonitor);
    // window.removeEventListener('keyup', this.keyUpMonitor);
  },
  mounted(){
    this.setup()
    this.enableDraggableElement(document.getElementById('draggableCanvas'))
    // window.addEventListener('keydown', this.keyDownMonitor);
    // window.addEventListener('keyup', this.keyUpMonitor);
    //load default AI model
    window.loadModelFromServer($('#aiModelSelect').val(), $('#aiModelSelect option:selected').text())

    const path = this.filePath || null

    if(path){

        window.fileName = 'awesome.nii'
        window.filePath = this.filePath
        const arrayBuffer = fs.readFileSync(path)
        let buffer = new Uint8Array(arrayBuffer).buffer
        handleFileStream(buffer)
        this.$store.dispatch('app/imageLoaded', true, { root: true })
    }
  },
  computed: {
    ...mapState({
      windowWidth: state => state.app.width || window.innerWidth,
      windowHeight: state => state.app.height || window.innerHeight
    }),
    imageLoaded() {
        return this.$store.state.app.imageLoaded;
    }
  },
  watch: {
    windowWidth(newValue, oldValue) {
       
      this.handleResize({
        width: newValue,
        height: this.windowHeight
      })
    },
    windowHeight(newValue, oldValue) {
      this.handleResize({
        width: this.windowWidth,
        height: newValue
      })
    },
  },
  methods:{
   
    enableDraggableElement(elmnt){
        var pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
        elmnt.onmousedown = dragMouseDown;

        function dragMouseDown(e) {
            e = e || window.event;
            e.preventDefault();
            // get the mouse cursor position at startup:
            pos3 = e.clientX;
            pos4 = e.clientY;
            document.onmouseup = closeDragElement;
            // call a function whenever the cursor moves:
            document.onmousemove = elementDrag;
        }

        function elementDrag(e) {
            e = e || window.event;
            e.preventDefault();
            
            if(!e.ctrlKey) return;

            // calculate the new cursor position:
            pos1 = pos3 - e.clientX;
            pos2 = pos4 - e.clientY;
            pos3 = e.clientX;
            pos4 = e.clientY;
            // set the element's new position:
            elmnt.style.top = (elmnt.offsetTop - pos2) + "px";
            elmnt.style.left = (elmnt.offsetLeft - pos1) + "px";
        }

        function closeDragElement() {
            // stop moving when mouse button is released:
            document.onmouseup = null;
            document.onmousemove = null;
        }
    },
    //keyDownMonitor(e){
        // const key = e.which || e.keyCode;
        // if (key === 17) {
        //     window.controlIsOn=true;
        // }
    //},
    //keyUpMonitor(e){
        // const key = e.which || e.keyCode;
        // if (key === 17) {
        //     window.controlIsOn=false;
        // }
        
    //},
    handleResize({ width, height }){
      fitToScreen()
      if( window.thectx.canvas ){
        centerImageAndFitToAvailableSpace()
      }
    },
    visCanvasDragEnter(evt){
      
    },
    visCanvasMouseWheel(evt){
        
        if(!this.imageLoaded){
            return
        }

        if (window.MPRActivated){
            return
        }
        if (!evt.ctrlKey){
            let x = parseInt(evt.deltaY);
            let slice = parseInt(window.thectx.slider.value);
            if (!window.DLRunning){
                if (x<0){
                    slice += 1;
                }
                else{
                    slice -= 1;
                }
                if ((slice >= 0) && (slice <= window.thectx.slider.max)) {
                    window.thectx.slider.value = parseInt(slice);
                    drawCanvas(window.thectx);
                }
            }
        }else{
            let x = parseInt(evt.deltaY);
            let scaleValueOld = scaleValue;
            
           let prevZoom = window.zoom

            if (x<0){
                window.zoom *= 1.15
                
                if (window.zoom > 1000){
                    window.zoom = 1000
                }
            }
            else{
                window.zoom /= 1.15

                if (window.zoom < 0.1){
                    window.zoom = 0.1
                }
            }

            const zoomDif = window.zoom / prevZoom
            
            //abort when zoom is at max or min values
            if (zoomDif === 1){
                return 
            }

            //scaleValue was used to scale the image, this was droped because of image resampling problems
            //for this reason, I'm forcing it to always be = 1
            scaleValue = 1;
            scaleValueOld = 1;
            
            const rect = window.vis_canvas.getBoundingClientRect();

            //if zoom increases -> x<0 -> the correction will be to translate the canvas to the negative direction
            const sig = x/Math.abs(x)
            
            //canvas element (it holds the real canvas, has a absolute position but 0 width and height ??)
            let dg = document.getElementById('draggableCanvas')

            let zoomCenterX, zoomCenterY
            
            //consider image center when cursor is not over the image
            if( !window.mouse_over_canvas ){
                zoomCenterX = rect.width/2
                zoomCenterY = rect.height/2
            }else{
                //or the actual cursor location 
                zoomCenterX = evt.x - dg.offsetLeft
                zoomCenterY = evt.y - dg.offsetTop
            }

            //the diference between the zoom center before and after zoom applied minus a constant correction (prob. padding related)
            const corrX = zoomCenterX - (zoomDif * zoomCenterX ) - (2 * sig) //why 2 and 8 ??
            const corrY = zoomCenterY - (zoomDif * zoomCenterY ) - (8 * sig) //why 2 and 8 ??

            //actually zoom the cnavas
            fitToScreen()
            drawCanvas(window.thectx); 

            //now correct the canvas position to maintain as much as possible the cursor center image pixel in place
            dg.style.top = String(dg.offsetTop + corrY) + "px"
            dg.style.left = String(dg.offsetLeft + corrX) + "px"
        }
    },
    visCanvasMouseEnter(evt){
       
        let mp = getMousePos(window.vis_canvas, evt);
        //this is to prevent a line to be drawed from last mouse leave 
        //position to the reenter point 
        window.drawingLine.fromX = mp.x
        window.drawingLine.fromY = mp.y

        if( !window.thectx.canvas ){
            console.log('no canvas')
            return;
        }
       
        //mouse buttons 1 and 2 (draw and erase)
        window.mouse_over_canvas = true;
        if(!evt.ctrlKey){
            window.drawActivated = (evt.buttons === 1 || evt.buttons === 2);
            window.eraseActivated = evt.buttons === 2;  
        }
      
 
    },
    visCanvasMouseLeave(evt){
    
        if( !window.thectx.canvas ){
           return;
        }
    
        if ( !window.MPRActivated){
            window.mouse_over_canvas = false
            //window.drawActivated = false;
            //window.eraseActivated = false;
            //window.translateActivated = false;
            //window.zoomingAct = false;
        }
      
    },
    visCanvasMouseUp(evt){
        

        window.mouseLeft = false

        document.exitPointerLock()

        window.drawActivated = false;
        window.eraseActivated = false;
        window.windowingActivated = false;
        window.translateActivated = false;
        window.zoomingAct = false;

        if ((window.DGInitialized && !evt.ctrlKey) && (window.mouse_over_canvas && evt.button!=1)){
            if (window.deepGrowModel.type == "DGV2") {
                setTimeout(function(){
                    window.deepGrowModel.status = "first"
                },0)
            }

            setTimeout(function(){
                window.DGActivated = false
                const slice = window.thectx.slider.value;
                const sliceSize = window.thectx.sliceSize;
                const sliceOffset = sliceSize * slice;
                for (var p=0; p<sliceSize; p++){
                    window.thectx.DG.full[sliceOffset+p] = window.thectx.DG.temp[p]
                }
                window.thectx.DG.positive=true

            },0)

        }

        if (!window.MPRActivated){
           if (evt.button==0 || evt.button==2){
            //segment pixels, activate draw
            document.exitPointerLock()
            window.MPRRotating = false
          }
        }
    },
    visCanvasMouseDown(evt){
        
      if( !this.imageLoaded){
           return;
        }

      if(window.MPRActivated){
        if (evt.button==0 && !evt.ctrlKey){
            window.drawActivated = true;
          MPRPointerShort()
        }
        if (evt.button==0 && evt.ctrlKey){
              window.MPRRotating = true
              window.vis_canvas.requestPointerLock()
        }
        if (evt.button==2 && !evt.ctrlKey){
            window.drawActivated = true;
            window.eraseActivated = true;
            MPRPointerShort(evt)
           
        }
      }

      window.mousePos = getMousePos(window.vis_canvas, evt);
      window.posx = window.mousePos.x;
      window.posy = window.mousePos.y;

      if (window.quizMode){
          quizGuess(window.posx, window.posy)
          return
      }

      if (window.MPRActivated){
          return
      }

      if (evt.button!=1 && window.thectx.memorySeg){
          memorizeSlice()
      }

      if (evt.button == 0 && evt.ctrlKey){
          window.translateActivated = true;

          window.historyposx = window.mousePos.x;
          window.historyposy = window.mousePos.y;
      }

        if (evt.button == 0 && !evt.ctrlKey){
         
          window.posx = window.mousePos.x;
          window.posy = window.mousePos.y;

          if (window.DGInitialized){
              window.DGActivated = true;
              window.thectx.DG.positive = true;
              window.sizeOfCircle=5*(window.thectx.cols/512)
          }
          else{
              window.drawActivated = true;
          }
          draw(window.vis_canvas, window.posx, window.posy);
      }
      
       if (evt.button == 1){
          window.vis_canvas.requestPointerLock()
          window.windowingActivated = true;
          
          window.historyposx = window.mousePos.rX;
          window.historyposy = window.mousePos.rY;
      }

       if (evt.button == 2 && evt.ctrlKey){
          window.vis_canvas.requestPointerLock()
          window.zoomingAct = true;
          
          window.historyposx = window.mousePos.rX;
          window.historyposy = window.mousePos.rY;
          window.origMousePos["x"] = window.mousePos.rX;
          window.origMousePos["y"] = window.mousePos.rY;
      }

       if (evt.button == 2 && !evt.ctrlKey){

          window.posx = window.mousePos.x;
          window.posy = window.mousePos.y;

          if (window.DGInitialized){
              window.DGActivated = true;
              window.thectx.DG.positive = false;
          }
          else{
              window.eraseActivated = true;
              window.drawActivated = true;
          }
          draw(window.vis_canvas, window.posx, window.posy);
      }
    },
    visCanvasMouseMove(evt){
      if(!this.imageLoaded) return

        const draggableCanvas = document.getElementById('draggableCanvas')
        const rect = draggableCanvas.getBoundingClientRect();

      if( !window.MPRActivated){
      
        window.mousePos = getMousePos(window.vis_canvas, evt);
        window.posx = window.mousePos.x;
        window.posy = window.mousePos.y;

        if (window.translateActivated) {

            // const changeX = window.mousePos.x-window.historyposx;
            // const changeY = window.mousePos.y-window.historyposy;

            // //window.translationX += changeX/window.scaleValue;
            // //window.translationY += changeY/window.scaleValue;
            // const newLeft = window.bg_canvas.offsetLeft + changeX
            // const newTop = window.bg_canvas.offsetTop + changeY

            // window.bg_canvas.style.left = String(newLeft)+"px";
            // window.bg_canvas.style.top = String(newTop)+"px";
    
            // window.pr_canvas.style.left = String(newLeft)+"px";
            // window.pr_canvas.style.top = String(newTop)+"px";
                
            // window.vis_canvas.style.left = String(newLeft)+"px";
            // window.vis_canvas.style.top = String(newTop)+"px";

            // requestAnimationFrame(simpleDrawCanvas);
            // window.historyposx = window.mousePos.x
            // window.historyposy = window.mousePos.y
        }

        else if (window.windowingActivated) {
            const changeX = evt.movementX;
            const changeY = evt.movementY;
            
            let windowWidth = window.intensDiv*255
            let windowLevel = window.intensBaseline+(windowWidth/2)
            windowWidth += changeX*windowWidth*0.0006
            windowLevel -= changeY*0.3
            
            window.intensDiv = windowWidth/255
            window.intensBaseline = windowLevel-(windowWidth/2)

            requestAnimationFrame(simpleDrawCanvas)

        }else if(window.zoomingAct) {
            // const changeY = evt.movementY/3;

            // window.scaleValueOld = window.scaleValue;
            
            // window.scaleValue*=1-changeY/75;
            // if (window.scaleValue<0.1){window.scaleValue = 0.1};
            // if (window.scaleValue>1000){window.scaleValue = 1000};
            
            // window.translationX -= window.origMousePos["x"] * (1/window.scaleValueOld-1/window.scaleValue);
            // window.translationY -= window.origMousePos["y"] * (1/window.scaleValueOld-1/window.scaleValue);
            
            // requestAnimationFrame(simpleDrawCanvas);

        }else if(!window.DLRunning){
            requestAnimationFrame(simpleDraw);
        }
      
      }else{

        const changeX = evt.movementX;
        const changeY = evt.movementY;

        if (!window.MPRRotating){

            window.mousePosGlobal[4] = getMousePos( window.vis_canvas, evt)["y"]
            window.mousePosGlobal[5] = getMousePos( window.vis_canvas, evt)["x"]

            MPRPointerShort(evt)    
        }

        if (evt.ctrlKey && evt.button==0 && evt.buttons==1){
            
            /* window.matrixGlobal = rotateMatrix(window.matrixGlobal, 1, (Math.PI/180)*changeX*0.1)
            window.matrixGlobal = rotateMatrix(window.matrixGlobal, 2, (Math.PI/180)*changeY*0.1) */
              window.yPRGlobal[1]+=(Math.PI/180)* changeY*0.1
              window.yPRGlobal[2]-=(Math.PI/180)* changeX*0.1

            if ( window.yPRGlobal[1]>Math.PI/2){
                  window.yPRGlobal[1]=Math.PI/2
            }
            if ( window.yPRGlobal[1]<-Math.PI/2){
                  window.yPRGlobal[1]=-Math.PI/2
            }
            if ( window.yPRGlobal[2]>Math.PI/2){
                  window.yPRGlobal[2]=Math.PI/2
            }
            if ( window.yPRGlobal[2]<-Math.PI/2){
                  window.yPRGlobal[2]=-Math.PI/2
            }

              window.matrixGlobal = yawPitchRollToMatrix( window.yPRGlobal[0], window.yPRGlobal[1], window.yPRGlobal[2])

            showMatrixSimple( window.matrixGlobal)
            return
        }
      }
    },
    setup(){
      const self = this

        //this is to expose the Niviewer component to the dom so we can call vue methods from the regular dom scripts
        // call any vue method like this Niviewer.someMethod(param1, param2) from any script included in this component domain
        for(let i=0; i< window.Vue.$children[0].$children.length; i++){

            if( typeof window.Vue.$children[0].$children[i].$refs['containerNifti'] !== 'undefined'){
                window.NiViewer = window.Vue.$children[0].$children[i].$refs['containerNifti'].__vue__.$children[0]
                break
            }
        }
      

      console.log('initiate configuration')
      
      window.segCodes = segCodes


      window.softSlice ={
          draw : false
      }
      window.startUpConditions ={}

      window.inputQuery = document.location.search
      window.hasLoadedNifti = false
      window.quizMode = false
      window.quizInitialized = false
      window.quizNextNr
      window.quizQuestionsRemaining
      window.quizScore
      window.quizStartTime
      window.lymphNodeStartupActivate = false
      window.startUpConditions.loadDeepGrow = false
      if (window.lymphNodeStartupActivate){
        window.startUpConditions.hideAllText = true
        window.startUpConditions.activateDG = true
        window.startUpConditions.activateModel = "DGV2LymphNodeModel"
        window.startUpConditions.openCT = true
        window.startUpConditions.demoText = true
      }

        window.thectx = {
            labels: {
                currentLabel : 1,
                vis : {
                    colormap : [1,220,255],
                    opacity : parseInt(255*0.3)
                },
                dgPos : {
                    colormap : [1, 100, 0],
                    opacity : parseInt(255*0.3)
                },
                dgNeg : {
                    colormap : [200, 1, 0],
                    opacity : parseInt(255*0.3)
                },
                1 : {
                    colormap : [50,80,170],
                    opacity : 255,
                    locked : false
                },
            },

            keyCodes: {

                increaseMaskOpacity : "d",
                decreaseMaskOpacity : "a",
                increasePointerOpacity : "D",
                decreasePointerOpacity : "A",
                
                increasePointerSize : "w",
                decreasePointerSize : "s",

                hideShowMask : "f",
                DGOnOff : "g",

                resetTransform : "r",
                fillSegment2d : "<",

                undo : "z",

            },

            startTime : Date.now(),
            segData : new Uint8Array(512*512).fill(0),
            slider : {value : parseInt(0)},
            rows:512,
            cols:512,
            sliceSize:512*512,
      }





      window.selectedModel={
          name : "none"
      }
      window.modelPrediction
        //keep the initial mirror consditions after imageload decides with the affine transformation matrix 
      window.initialMirrorHorizontal = false
      window.initialMirrorVertical = false
        //the actual mirror conditions
      window.mirrorActivated = false
      window.mirrorVerticalActivated = false

      window.windowedImageDataPredicting = false
      window.mousePos

      window.DGInitialized = false
      window.DGActivated = false
      window.DLRunning = false
      window.MPRActivated = false
      window.thresholdPreview = true
      window.deepGrowModel = {}
      window.deepGrowModel.name = "none"

    


      window.zoomingAct = false
      window.resizingAct = false
      window.refreshIntervalId
      window.startTime
      
      window.sizeOfCircle = 10;//document.getElementById("pointerSizeText").value
      window.upperThreshold = 10000
      window.lowerThreshold = -10000
      window.thresholdActivated = false; //document.getElementById("threshChBox").checked
      window.interpolActive = true; //document.getElementById("interpolChBox").checked  //this is set in navDropdownOptions
      window.fluidPointActive = true; //document.getElementById("fluidPointChBox").checked  //this is set in navDropdownOptions
      window.justEnteredCanvas = true //tell fluidpointer 
      window.pixelValShowAct = false; //document.getElementById("pixelValChBox").checked  //this is set in navDropdownOptions
      window.segVolumeShowAct = false; //document.getElementById("segVolumeChBox").checked //this is set in navDropdownOptions

      window.predictionCanvasOpacity = 0.7
     //document.querySelector("#pr_canvas").style.opacity = window.predictionCanvasOpacity;
      window.translateActivated = false
      window.scaleValue = 1
      window.zoom = 1
      
      window.translationX = 0
      window.translationY = 0
      window.rotationCSS = 0
      window.intensBaseline = 0
      window.intensDiv = 5
      window.windowingActivated = false
      window.historyposx
      window.historyposy
      window.posx=-1000
      window.posy=-1000
      window.drawActivated = false
      window.eraseActivated = false
      window.mouse_over_canvas = false

      // window.drawingNow = {
      //     fromX : 0,
      //     fromY : 0,
      //     active : false,
      //     startX : 0,
      //     startY : 0,
      // }
      window.drawingNow = false

      window.drawingLine = {
          fromX : 0,
          fromY : 0,
          active : false,
          startX : 0,
          startY : 0,
      }

      window.wrapperTopPosition = 56
      window.toolbarWidth = 250
      window.gapSize = 3
      window.sliderWidth = 13

      window.loadedDicom

      window.MPRInitiated = false
      window.MPRRotating = false
      
      window.matrixGlobal = [1,0,0,0,1,0,0,0,1]
      window.yPRGlobal = [0,0,0]

      window.checkBoxValueCounter = 1
      window.checkBoxOldNumber = 1

      window.thrSlider
      window.thrSliderMax
      window.thrSliderMin
      window.thrSliderStep=1
      window.thrSliderSlice
      window.thrSliderSliceMin
      window.thrSliderSliceMax
      window.pointerSizeSlider
      window.maskOpacitySlider
      window.colorChangeInProgress = false
      window.segFileName = null //if set in init means we're edting an existing segmentation
      window.segmentationLoaded = false //will be set to true once segmentation is loaded to prevent further loads
   

      window.origMousePos={}
      window.temp_nii_header={}
      window.uns_canvas = document.getElementById("UnseenCanvas")
      window.uns_ctx = window.uns_canvas.getContext("2d")
      window.uns_canvas_thr = document.getElementById("UnseenCanvasThr")
      window.uns_ctx_thr = window.uns_canvas_thr.getContext("2d")
      window.uns_canvas_mask = document.getElementById("UnseenCanvasMask")
      window.uns_ctx_mask = window.uns_canvas_mask.getContext("2d")
      window.uns_canvas_vis = document.getElementById("UnseenCanvasVis")
      window.uns_ctx_vis = window.uns_canvas_vis.getContext("2d")
      window.bg_canvas = document.getElementById("bg_canvas")
      window.bg_ctx = window.bg_canvas.getContext("2d")
      window.pr_canvas = document.getElementById("pr_canvas")
      window.pr_ctx = window.pr_canvas.getContext("2d")
      window.vis_canvas = document.getElementById('vis_canvas')
      window.vis_ctx = window.vis_canvas.getContext("2d")

      //window.modalLemo = document.getElementById("controlsModal")
      //window.modelsModalLemo = document.getElementById("modelsModal")
      //window.btnLemo = document.getElementById("controlsModalBtn")
      //window.modelsBtnLemo = document.getElementById("controlsModelModalBtn")
      window.segmentAboveBelow = 0
      window.fullscreenActivated = false

      window.subSegmentation = {
        mode: 1,
        activated: false,
        pos: {
          1: [20,50],
          2: [60,60],
        }
      }

      window.upperLeftInfoBar = document.getElementById("upperLeftInfoBar");
      window.axesText = document.createElement("text");

      window.axesText.style.padding = "0px 8px"
      window.axesText.style.left = "32px"
      window.axesText.style.top = "576px"
      window.axesText.style.margin = "10px"
      window.axesText.style.position = "absolute"
      window.axesText.id = "mainButtonToAddSegValues"
      window.axesText.style.color = "white"
      window.axesText.style.fontSize = "12px"
      window.axesText.onclick = function(){window.axesText.innerHTML = " "}

      document.getElementById("toolbar-right").appendChild(window.axesText)


      window.globalCaliperVals = {
          activated : false,
          fromRow : 0,
          fromCol : 0,
          toRow : 0,
          toCol : 0,
      }

        //added last update - try to see what changes
        window.highlightMaskBoundaries = false




      if (!isCanvasSupported()){
          let span = document.createElement('span');
          span.style.fontSize = '200%';
          span.style.backgroundColor = "rgb(255,255,255)";
          let text = document.createTextNode("Your browser seems to not support Canvas. MedSeg works best with Chrome.")
          span.appendChild( text)
          document.body.appendChild( span)
      }

      if (window.startUpConditions.activateModel){
        if (window.startUpConditions.activateModel == "DGV2LymphNodeModel"){
            selectDGV2LymphNodes()
        }
      } else{
          if (window.startUpConditions.loadDeepGrow){
              selectDeepGrow()
          }
      }

      if (window.startUpConditions.hideAllText){
          document.getElementById("toolbar-right").style.visibility = 'hidden'
      }

      if (window.startUpConditions.activateDG){
          window.DGInitialized = true
          window.histryPointerSize = 20

          window.thectx.labels.dgPos.opacity = parseInt(0.5*255);
          window.thectx.labels.dgNeg.opacity = parseInt(0.5*255);
          window.sizeOfCircle = 5
          document.getElementById("pointerSizeText").value = 5;
      }

      if ( window.startUpConditions.openCT){
          window.startUpConditions.intensBaseline = -185
          window.startUpConditions.intensDiv = 1.85;
      }

      if (window.startUpConditions.demoText){
          let text = document.createTextNode("Requires Google Chrome to work and works best on computers with dedicated GPUs.")
          document.body.appendChild(text)
          text = document.createElement("br")
          document.body.appendChild(text)
          text = document.createTextNode("More information will be added and a more suitable CT abdomen chosen.")
          document.body.appendChild(text)
          text = document.createElement("br")
          document.body.appendChild(text)
          text = document.createTextNode("In short: move mouse over interesting structure (resembling a lymph node), press the left mouse button and hold it pressed until segmentation in blue appears. While holding the mouse pressed, you can move around the mouse or press and hold buttons 'w' or 's' to make the point larger or smaller. Wheel scroll changes slices and 'Delete' removes segmentation on current slice.")
          document.body.appendChild(text)
          text = document.createElement("br")
          document.body.appendChild(text)
          text = document.createTextNode("If you have any questions, I would be happy to respond through email (sakinis.tomas@gmail.com). Thanks for visiting and sorry about the current premature status.")
          document.body.appendChild(text)

      }


      //first 3 values denote where the origin of rotation is, last are changeable
      //on simple mousemove (without controlkey)
      window.mousePosGlobal = [0,0,0,0,0,0] //slice,row,col, newSl, newRow, newCol


      document.addEventListener("ctxReady", _initAfterCtx, false);
      document.addEventListener('contextmenu', evt => evt.preventDefault());
      document.addEventListener('keyup', function(evt){

          if (evt.key == "w" || evt.key == "W"){
            
              clearInterval(window.refreshIntervalId)
              window.resizingAct = false

              if (!window.drawingNow && !window.MPRActivated){
                  draw( window.vis_canvas,  window.posx,  window.posy)
              }
              //sync new size to the slider in tools
              window.pointerSizeSlider.slider('setValue',$('#pointerSizeText').val(), true);
          }
          if (evt.key == "s" || evt.key == "S"){
              clearInterval(window.refreshIntervalId)
              window.resizingAct = false
              if (!window.drawingNow && !window.MPRActivated){
                  draw( window.vis_canvas, window.posx, window.posy)
              }
              //sync new size to the slider in tools
              window.pointerSizeSlider.slider('setValue',$('#pointerSizeText').val(), true);
          }
      })
    //    window.vis_canvas.addEventListener('mouseup', function(evt){
            
        //   if (!window.MPRActivated){
        //       return
        //   }
        //   if (evt.button==0 || evt.button==2){

        //       //segment pixels, activate draw
        //       document.exitPointerLock()
        //        window.MPRRotating = false
        //        window.drawActivated = false;
        //        window.eraseActivated = false;
        //   }
    //   })

    //    window.vis_canvas.addEventListener('wheel', function(evt){
         
    //       if (!window.MPRActivated){
    //           return
    //       }
    //       var x = parseInt(evt.deltaY);

    //       if (evt.ctrlKey){
    //           if (x<0){
    //                window.scaleValue*=1.2;
    //               if ( window.scaleValue>1000){ window.scaleValue = 1000}
    //           }
    //           else{
    //                window.scaleValue/=1.2;
    //               if ( window.scaleValue<0.1){ window.scaleValue = 0.1}
    //           }
    //           showMatrixSimple( window.matrixGlobal)
          
    //       }else{
    //           if (evt.deltaY>0){
    //                window.mousePosGlobal[3] += 2
    //           }
    //           else{
    //                window.mousePosGlobal[3] -= 2
    //           }
    //           showMatrixSimple( window.matrixGlobal)
              
    //       }

    //   })


      window.addEventListener('keydown', function(evt){
        
          if (evt.key == "0" && window.mouse_over_canvas){
               window.MPRActivated =!window.MPRActivated

              if (window.MPRActivated){
                  
                  window.mousePosGlobal[0] = parseInt(window.thectx.slider.value)
                  window.mousePosGlobal[1] = window.mousePos["y"]
                  window.mousePosGlobal[2] = window.mousePos["x"]


                  window.mousePosGlobal[3] = parseInt(window.thectx.slider.value)
                  window.mousePosGlobal[4] = window.mousePos["y"]
                  window.mousePosGlobal[5] = window.mousePos["x"]

                  showMatrixSimple(window.matrixGlobal)
              }
              else{
                  
                  drawCanvas(window.thectx)
                  window.matrixGlobal = [1,0,0,0,1,0,0,0,1]
                  window.yPRGlobal = [0,0,0]

              }
          }
          if (!window.MPRActivated){
              return
          }


          if (evt.key == "p"){
              var NewMousePos = mousePosMatrix(window.matrixGlobal, window.mousePosGlobal[0],window.mousePosGlobal[1],window.mousePosGlobal[2])
          }

          if (window.mouse_over_canvas && evt.key == "1"){
              //mediastinum
              window.windowWidth = 350;
              window.windowLevel = 60;
          
              window.intensDiv = window.windowWidth/255;
              window.intensBaseline = window.windowLevel-(window.windowWidth/2);
              showMatrixSimple(window.matrixGlobal)
          }
          if (window.mouse_over_canvas && evt.key == "2"){
              //brain
              var windowWidth = 80;
              var windowLevel = 40;
          
              window.intensDiv = window.windowWidth/255;
              window.intensBaseline = window.windowLevel-(window.windowWidth/2);
              showMatrixSimple(window.matrixGlobal)
          }
          if (window.mouse_over_canvas && evt.key == "3"){
              //lungs
              var windowWidth = 1500;
              var windowLevel = -450;
          
              window.intensDiv = window.windowWidth/255;
              window.intensBaseline = window.windowLevel-(window.windowWidth/2);
              showMatrixSimple(window.matrixGlobal)
          }
          if (window.mouse_over_canvas && evt.key == "4"){
              //soft tissue
              var windowWidth = 450;
              var windowLevel = 50;
          
              window.intensDiv = windowWidth/255;
              window.intensBaseline = window.windowLevel-(window.windowWidth/2);
              showMatrixSimple(window.matrixGlobal)
          }
          if (window.mouse_over_canvas && evt.key == "5"){
              //bones
              var windowWidth = 2000;
              var windowLevel = 350;
          
              window.intensDiv = window.windowWidth/255
              window.intensBaseline = window.windowLevel-(window.windowWidth/2)
              showMatrixSimple(window.matrixGlobal)
          }
          
          if ((evt.key == "w" || evt.key == "W") && ((!window.DGInitialized) || (window.deepGrowModel.type == "DGV2"))){
              if (!window.resizingAct){
                  window.startTime = Date.now()
                  window.resizingAct = true
                  window.refreshIntervalId = setInterval(() => {
                      if (window.DGInitialized){
                          window.sizeOfCircle*=1.05;
                      }
                      else{
                          window.sizeOfCircle*=1.01+(Date.now()-window.startTime)/20000;
                      }
                      if (window.sizeOfCircle > 10000){
                          window.sizeOfCircle = 10000
                      }
                      if (!window.drawingNow){
                      document.getElementById("pointerSizeText").value = window.sizeOfCircle.toFixed(1)
                          MPRPointerShort()
                      }
                  }, 10);
              }
          }
          if ((evt.key == "s" || evt.key == "S") && ((!window.DGInitialized) || (window.deepGrowModel.type == "DGV2"))){
              if (!resizingAct){
                  window.startTime = Date.now()
                  window.resizingAct = true
                  window.refreshIntervalId = setInterval(() => {
                      if (window.DGInitialized){
                          window.sizeOfCircle/=1.05;
                      }
                      else{
                          window.sizeOfCircle/=1.01+(Date.now()-window.startTime)/20000;
                      }
                      if (window.sizeOfCircle < 0.0001){
                          window.sizeOfCircle = 0.0001
                      }
                      document.getElementById("pointerSizeText").value = window.sizeOfCircle.toFixed(1)
                      if (!window.drawingNow){
                          MPRPointerShort()
                      }
                  }, 10);
              }
          }
          if ((evt.key == "q") || (evt.key == "Q")){
              var rememberLabel = window.thectx.labels.currentLabel
              if (window.thectx.labels.currentLabel>1){
                  activateOtherLabelDiv(window.thectx.labels.currentLabel-1)
              }

              try{window.thectx.DG.full.fill(0)}catch{}
              if (!evt.shiftKey){
                  lockLabel(rememberLabel)
              }
              unlockLabel(window.thectx.labels.currentLabel)
              MPRPointerShort()
          }
          if ((evt.key == "e") || (evt.key == "E")){
              var rememberLabel = window.thectx.labels.currentLabel

              if (window.thectx.labels.currentLabel<window.checkBoxValueCounter-1){
                  activateOtherLabelDiv(window.thectx.labels.currentLabel+1)
              }
              else{
                  try{
                      addSegmentationLayer();
                      activateOtherLabelDiv(window.checkBoxValueCounter-1)
                  }
                  catch(err){console.log(err)}
              }
              try{window.thectx.DG.full.fill(0)}catch{}
              if (!evt.shiftKey){
                  lockLabel(rememberLabel)
              }
              unlockLabel(window.thectx.labels.currentLabel)
              MPRPointerShort()
          }
      })

      window.addEventListener('keydown', function(evt){
          if (window.mouse_over_canvas){
              evt.preventDefault()
          }
          if (window.MPRActivated){
              return
          }
          if (window.mouse_over_canvas && (evt.key == "ArrowRight")){

              window.windowingActivated = !window.windowingActivated

              if (window.windowingActivated){
                  window.vis_canvas.requestPointerLock()
                  window.windowingActivated = true;
                  let mousePos = getMousePos(window.vis_canvas, evt);
                  window.historyposx = mousePos.rX;
                  window.historyposy = mousePos.rY;
              }
              else{
                  window.windowingActivated = false
                  document.exitPointerLock()
              }
          }

          if (window.mouse_over_canvas && (evt.key == "Delete" || evt.keyCode == 8)){
              var slice = window.thectx.slider.value;
              var sliceSize = window.thectx.sliceSize;
              var sliceOffset = sliceSize * slice;

              try{
                  for (var p=0; p<sliceSize; p++){
                      var value = window.thectx.DG.full[sliceOffset+p]
                      if (value!=0){
                          window.thectx.DG.full[sliceOffset+p] = 0
                      }   
                  }
              }catch{}

              for (var p=0; p<sliceSize; p++){
                  var value = window.thectx.segData[sliceOffset+p]
                  if (value!=0){
                      var segValueOfVoxel = window.thectx.segData[sliceOffset+p]
                      if (segValueOfVoxel>0){
                          var lockedStatus = window.thectx.labels[segValueOfVoxel].locked
                          if (!lockedStatus){
                              window.thectx.segData[sliceOffset+p] = 0
                          }
                      }
                  }
              }
              visualizeMaskData()
              draw(window.vis_canvas, window.posx, window.posy);
          }
          if (evt.key == "Enter"){
              //console.log("If only Halldor could make it save correct for all types of niftis");
          }

          if ((evt.key == "w" || evt.key == "w".toUpperCase()) && ((!window.DGInitialized) || (deepGrowModel.type == "DGV2"))){
            
              if (!resizingAct){
                  window.startTime = Date.now()
                  window.resizingAct = true

                  if (!window.drawingNow){
                      requestAnimationFrame(resizingPointerAnimationGrow);
                  }
              }
              else{return}
          }
          if ((evt.key == "s" || evt.key == "S") && ((!window.DGInitialized) || (deepGrowModel.type == "DGV2"))){
              if (!resizingAct){
                  window.startTime = Date.now()
                  window.resizingAct = true
                  if (!window.drawingNow){
                      requestAnimationFrame(resizingPointerAnimationShrink);
                  }
              }
              else{return}
          }
          if ((evt.key == "q") || (evt.key == "Q")){
              var rememberLabel = window.thectx.labels.currentLabel
              if (window.thectx.labels.currentLabel>1){
                  activateOtherLabelDiv(window.thectx.labels.currentLabel-1)
              }

              try{window.thectx.DG.full.fill(0)}catch{}
              if (!evt.shiftKey){
                  lockLabel(rememberLabel)
              }
              unlockLabel(window.thectx.labels.currentLabel)
              draw(window.vis_canvas, window.posx, window.posy);
          }
          if ((evt.key == "e") || (evt.key == "E")){
              var rememberLabel = window.thectx.labels.currentLabel

              if (window.thectx.labels.currentLabel<window.checkBoxValueCounter-1){
                  activateOtherLabelDiv(window.thectx.labels.currentLabel+1)
              }
              else{
                  try{
                      addSegmentationLayer();
                      activateOtherLabelDiv(window.checkBoxValueCounter-1)
                  }
                  catch(err){console.log(err)}
              }
              try{window.thectx.DG.full.fill(0)}catch{}
              if (!evt.shiftKey){
                  lockLabel(rememberLabel)
              }
              unlockLabel(window.thectx.labels.currentLabel)
              draw(window.vis_canvas, window.posx, window.posy);
          }
          if (evt.key == window.thectx.keyCodes.undo && evt.ctrlKey ){

              var slice = window.thectx.slider.value;
              var sliceSize = window.thectx.sliceSize;
              var sliceOffset = sliceSize * slice;
          
              for (var p=0; p<window.thectx.memorySeg.length; p+=1){
                  window.thectx.segData[sliceOffset+p] = window.thectx.memorySeg[p]
              }

              drawCanvas(window.thectx)
          }
          function setNewThreshold(min, max){
            window.thresholdActivated = true
            window.lowerThreshold = min
            window.upperThreshold = max
            window.thrSlider.slider('setValue',[min,max], true, true);
            //current toggle threshold button
            let currentThrButton = $('.toolbar-toggle-btn[data-toggle-targetid="threshChBox"]').not('.inactive');
            //only turn on if it's off (which means the toggle-value must be = "true")
            if( currentThrButton.data('toggle-value') ){
                $('.toolbar-toggle-btn[data-toggle-targetid="threshChBox"]').not('.inactive').trigger('click')
            }
            $('#minThrText').val(window.lowerThreshold)
            $('#maxThrText').val(window.upperThreshold)
            requestAnimationFrame(simpleDraw)
          }
          
          //decrease min threshold
          if(evt.key == "y"){
            let newValue = Math.max(window.thrSliderMin, window.lowerThreshold - window.thrSliderStep)
            
            setNewThreshold(newValue, window.upperThreshold)
          }
          //increase min threshold
          if(evt.key == "u"){
            let newValue = Math.min(window.upperThreshold, window.lowerThreshold + window.thrSliderStep)
            setNewThreshold(newValue, window.upperThreshold)
          }
          //decrease max threshold
          if (evt.key == "i"){
            let newValue = Math.max(window.lowerThreshold, window.upperThreshold - window.thrSliderStep)
            setNewThreshold(window.lowerThreshold, newValue)
          }
          //increase max threshold
          if(evt.key == "o"){
            let newValue = Math.min(window.thrSliderMax, window.upperThreshold + window.thrSliderStep)
            setNewThreshold(window.lowerThreshold, newValue)
          }
             
          if ((evt.key == window.thectx.keyCodes.hideShowMask) || (evt.key == window.thectx.keyCodes.hideShowMask.toUpperCase())){
            hideShowMask()
          }
          if (evt.key == window.thectx.keyCodes.increaseMaskOpacity){
              var x = parseFloat(document.querySelector("#pr_canvas").style.opacity);
              x += 0.1;
              if (x > 1) { x = 1; }
              document.querySelector("#pr_canvas").style.opacity = x;
              document.getElementById("maskOpacityText").value = x.toFixed(1);
              //sync to toolbar
              window.maskOpacitySlider.slider('setValue',$("#maskOpacityText").val(), true);
              
          }
          if (evt.key == window.thectx.keyCodes.increasePointerOpacity){

              if (window.DGInitialized){
                  var x = parseFloat(window.thectx.labels.dgPos.opacity/255)
                  x += 0.1;
                  if (x > 1) { x = 1; }
                  window.thectx.labels.dgPos.opacity = parseInt(x*255);
                  window.thectx.labels.dgNeg.opacity = parseInt(x*255);
              }
              else{
                  var x = parseFloat(window.thectx.labels.vis.opacity/255)
                  x += 0.1;
                  if (x > 1) { x = 1; }
                  window.thectx.labels.vis.opacity = parseInt(x*255);
              }
              draw(window.vis_canvas, window.posx, window.posy)
          }
          if (evt.key == window.thectx.keyCodes.decreaseMaskOpacity){
              var x = document.querySelector("#pr_canvas").style.opacity
              x -= 0.1;
              if (x < 0.11) { x = 0.1; }
              document.querySelector("#pr_canvas").style.opacity = x;
              document.getElementById("maskOpacityText").value = x.toFixed(1);
              //sync to toolbar
              window.maskOpacitySlider.slider('setValue',$("#maskOpacityText").val(), true);
          }
          if (evt.key == window.thectx.keyCodes.decreasePointerOpacity){
              if (window.DGInitialized){
                  var x = parseFloat(window.thectx.labels.dgPos.opacity/255)
                  x -= 0.1;
                  if (x < 0.11) { x = 0.1; }
                  window.thectx.labels.dgPos.opacity = parseInt(x*255);
                  window.thectx.labels.dgNeg.opacity = parseInt(x*255);
              }
              else{
                  var x = parseFloat(window.thectx.labels.vis.opacity/255)
                  x -= 0.1;
                  if (x < 0.11) { x = 0.1; }
                  window.thectx.labels.vis.opacity = parseInt(x*255);
              }
              draw(window.vis_canvas, window.posx, window.posy)
          }
          if (evt.key == window.thectx.keyCodes.resetTransform){
              if (!evt.ctrlKey){

                const slice = window.thectx.slider.value;
                const sliceSize = window.thectx.sliceSize;
                const sliceOffset = sliceSize * slice;
                const thisslice = window.thectx.typedData.slice(sliceOffset,sliceOffset+sliceSize)

                window.initIntensityOnFirstLoad(thisslice);

                window.mirrorActivated = false
                window.mirrorVerticalActivated = false
                window.rotationCSS = 0
                window.changeCSSTransform()
              }

              
              window.translationX = 0
              window.translationY = 0
              window.scaleValue = 1
              drawCanvas(window.thectx); 
          }
          if (evt.key == "v"){

              var sumpixels = 0
              var volumeOneVoxel=window.thectx.niftiHeader["pixDims"][1]*window.thectx.niftiHeader["pixDims"][2]*window.thectx.niftiHeader["pixDims"][3]
              var sumpixels = 0
              var total = window.thectx.segData.length
              var segData = window.thectx.segData
              for (var counter=0; counter < total; counter++){
                  if (segData[counter]>0){
                      sumpixels+=1
                  }
              }

              console.log("segmented voxels = " + String(sumpixels))
              console.log("volume = " + String(Math.round(sumpixels*volumeOneVoxel)/1000)+ " ml")
          }
          if (evt.key == "t"){
              window.thresholdActivated = !window.thresholdActivated
              document.getElementById("threshChBox").checked = window.thresholdActivated;
              //toggle the threshold; this works because this events makes the same thing and they start with the same state
              $('.toolbar-toggle-btn[data-toggle-targetid="threshChBox"]').not('.inactive').trigger('click')

              requestAnimationFrame(simpleDraw)
          }

          if (evt.key == "T"){
              let unseenRoi =  window.uns_ctx_vis.getImageData(0,0,window.thectx.cols,window.thectx.rows);
              let slice = window.thectx.slider.value;
              let sliceSize = window.thectx.sliceSize;
              let sliceOffset = sliceSize * slice;
          
              //var x = Math.floor(window.posx/window.scaleValue - window.translationX);
              //var y = Math.floor(window.posy/window.scaleValue - window.translationY);
              //var centerValue = window.thectx.typedData[sliceOffset + y*window.thectx.cols + x]
          
              let array = []
          
              for (let p=0; p<unseenRoi.data.length; p+=4){
                  if (unseenRoi.data[p+3]>0){
                      array.push(window.thectx.typedData[sliceOffset+p/4])
                  }
              }    

              let minAndMax = minMaxArray(array)
              let min = minAndMax[0]
              let max = minAndMax[1]

              window.lowerThreshold = min
              window.upperThreshold = max
              window.thrSlider.slider('setValue',[window.lowerThreshold,window.upperThreshold], true, true);
              //current toggle threshold button
              let currentThrButton = $('.toolbar-toggle-btn[data-toggle-targetid="threshChBox"]').not('.inactive');
              //only turn on if it's off (which means the toggle-value must be = "true")
              if( currentThrButton.data('toggle-value') ){
                  $('.toolbar-toggle-btn[data-toggle-targetid="threshChBox"]').not('.inactive').trigger('click')
              }
              
              
              window.thresholdActivated = true

              minThrText.value = window.lowerThreshold
              maxThrText.value = window.upperThreshold

              document.getElementById("threshChBox").checked = true;

              requestAnimationFrame(simpleDrawCanvas)
          }


          if (evt.key == "k"){
              
              roiAreaAnalysis()
          }
          if (window.mouse_over_canvas && evt.key == "-"){
              var unseenRoi =  window.uns_ctx_vis.getImageData(0,0,window.thectx.cols,window.thectx.rows);
              var slice = window.thectx.slider.value;
              var sliceSize = window.thectx.sliceSize;
              var sliceOffset = sliceSize * slice;

              var array = []
              for (var p=0; p<unseenRoi.data.length; p+=4){
                  if (unseenRoi.data[p+3]>0){
                      array.push(window.thectx.typedData[sliceOffset+p/4])
                  }
              }
              var avergageValue = meanOfArray(array)


              window.lowerThreshold = avergageValue
              window.thresholdActivated = true
              document.getElementById("threshChBox").checked = true;
          
              minThrText.value = window.lowerThreshold

              window.thrSlider.slider('setValue',[parseInt(window.lowerThreshold),parseInt(window.upperThreshold)], true, true);
              $('#threshChBox').prop('checked', true);

              requestAnimationFrame(simpleDraw)
          }
          if (window.mouse_over_canvas && evt.key == "+"){
              var unseenRoi =  window.uns_ctx_vis.getImageData(0,0,window.thectx.cols,window.thectx.rows);
              var slice = window.thectx.slider.value;
              var sliceSize = window.thectx.sliceSize;
              var sliceOffset = sliceSize * slice;

              var array = []
              for (var p=0; p<unseenRoi.data.length; p+=4){
                  if (unseenRoi.data[p+3]>0){
                      array.push(window.thectx.typedData[sliceOffset+p/4])
                  }
              }
              var avergageValue = meanOfArray(array)

              window.upperThreshold = avergageValue
              window.thresholdActivated = true
              document.getElementById("threshChBox").checked = true;
            
              maxThrText.value = window.upperThreshold

              window.thrSlider.slider('setValue',[window.lowerThreshold,window.upperThreshold], true, true);
              $('#threshChBox').prop('checked', true);
              requestAnimationFrame(simpleDraw)

          }
          if (evt.key == "p" || evt.key ==" "){
              //console.log('replaced by startAIpredictOnCurrentSlice function in nifti-viewer.js');
              startAIpredictOnCurrentSlice()

              // if (selectedModel.name!="none"){
              //     if (window.thectx.memorySeg){
              //         memorizeSlice()
              //     }
              //     selectedModel.neighborSlice=0
              //     tf.tidy(() => {predictCurrentSlice(selectedModel, windowedImageDataPredicting)});
              //     drawCanvas(window.thectx);
              // }
          }
          if (evt.key == "P"){

              //predict all slices
              if (selectedModel.name!="none"){
                  for (let i = 0, p = Promise.resolve(); i<=parseInt(window.thectx.slider.max);i+=1){
                      let a=parseInt(window.thectx.slider.max)
                      const sync =true;
                      p = p.then(_ => new Promise(resolve =>
                          setTimeout(function () {
                              window.thectx.slider.value = a
                              window.upperLeftInfoBar.innerHTML="Segmenting. "+String(a)+ " slices left"
                              tf.tidy(() => {predictCurrentSlice(selectedModel, windowedImageDataPredicting, sync)});
                              drawCanvas(window.thectx);
                              a--
                              if (a<0){
                                  window.upperLeftInfoBar.innerHTML=" "
                              }
                              resolve();
                          }, 0)
                      ));
                      window.upperLeftInfoBar.innerHTML=" "
                      //drawCanvas(window.thectx);
                      //tf.tidy(() => {predictCurrentSlice(selectedModel, windowedImageDataPredicting, sync=true)});
                  }
              }
          }
          if (evt.key == "c"){
              window.predictSliceAbove()
            //   if (selectedModel.name!="none"){
            //       //predict slice below
            //       if (window.thectx.slider.value>0){
            //         window.thectx.slider.value=parseInt(window.thectx.slider.value)-1
            //         drawCanvas(window.thectx);
            //         selectedModel.neighborSlice=1
            //         tf.tidy(() => {predictCurrentSlice(selectedModel, windowedImageDataPredicting)});
            //       }
            //   }
          }
          if (evt.key == "x"){
              window.predictSliceBelow()
            //   if (selectedModel.name!="none"){
            //   //predict slice above
            //       if (window.thectx.slider.value<parseInt(window.thectx.slider.max)){
            //         window.thectx.slider.value=parseInt(window.thectx.slider.value)+1
            //         drawCanvas(window.thectx);
            //         selectedModel.neighborSlice=-1
            //         tf.tidy(() => {predictCurrentSlice(selectedModel, windowedImageDataPredicting)});
            //       }
            //   }
          }
          if (evt.key == "g"){
              //replaced by corresponding function toggleDeepgrow
              toggleDeepgrow();
              // if (deepGrowModel.name!="none"){
              //     window.DGInitialized = !window.DGInitialized
              //     if (!window.DGInitialized){
              //         window.sizeOfCircle = parseFloat(window.histryPointerSize);
              //         document.getElementById("pointerSizeText").value = window.sizeOfCircle.toFixed(2)
                      
              //         setTimeout(function(){
              //             window.DGActivated = false;
              //             window.DGInitialized = false;
              //             draw(window.vis_canvas, window.posx, window.posy)},0)
              //     }
              //     else{
              //         window.histryPointerSize = window.sizeOfCircle
              //         window.sizeOfCircle = 5*(window.thectx.cols/512);
              //         document.getElementById("pointerSizeText").value = window.sizeOfCircle.toFixed(2)    
              //         draw(window.vis_canvas, window.posx, window.posy)
              //     }
              // }

          }
          if (window.mouse_over_canvas && evt.key == "1"){
              //mediastinum
              const windowWidth = 350;
              const windowLevel = 60;

              window.intensDiv = windowWidth/255;
              window.intensBaseline = windowLevel-(windowWidth/2);
              drawCanvas(window.thectx);
          }
          if (window.mouse_over_canvas && evt.key == "2"){
              //brain
              const windowWidth = 80;
              const windowLevel = 40;

              window.intensDiv = windowWidth/255;
              window.intensBaseline = windowLevel-(windowWidth/2);
              drawCanvas(window.thectx);
          }
          if (window.mouse_over_canvas && evt.key == "3"){
              //lungs
              const windowWidth = 1500;
              const windowLevel = -450;

              window.intensDiv = windowWidth/255;
              window.intensBaseline = windowLevel-(windowWidth/2);
              drawCanvas(window.thectx);
          }
          if (window.mouse_over_canvas && evt.key == "4"){
              //soft tissue
              const windowWidth = 450;
              const windowLevel = 50;

              window.intensDiv = windowWidth/255;
              window.intensBaseline = windowLevel-(windowWidth/2);
              drawCanvas(window.thectx);
          }
          if (window.mouse_over_canvas && evt.key == "5"){
              //bones
              const windowWidth = 2000;
              const windowLevel = 350;

              window.intensDiv = windowWidth/255
              window.intensBaseline = windowLevel-(windowWidth/2)
              drawCanvas(window.thectx);
          }
          if (window.mouse_over_canvas && evt.key == "6"){
              //normalize
              const slice = window.thectx.slider.value;
              const sliceSize = window.thectx.sliceSize;
              const sliceOffset = sliceSize * slice;
          
              const thisslice = window.thectx.typedData.slice(sliceOffset,sliceOffset+sliceSize)
          
              initIntensityOnFirstLoad(thisslice)
              drawCanvas(window.thectx);
          }
          if (window.mouse_over_canvas && evt.key == "7"){
              const unseenRoi =  window.uns_ctx_vis.getImageData(0,0,window.thectx.cols,window.thectx.rows);
              const slice = window.thectx.slider.value;
              const sliceSize = window.thectx.cols * window.thectx.rows;
              const sliceOffset = sliceSize * slice;
          
              const x = Math.floor(window.posx/window.scaleValue - window.translationX);
              const y = Math.floor(window.posy/window.scaleValue - window.translationY);
              //var centerValue = window.thectx.typedData[sliceOffset + y*window.thectx.cols + x]
          
              const array = []
          
              for (let p=0; p<unseenRoi.data.length; p+=4){
                  if (unseenRoi.data[p+3]>0){
                      array.push(window.thectx.typedData[sliceOffset+p/4])
                  }
              }

              const min = minMaxArray(array)[0];
              const max = minMaxArray(array)[1];
              window.intensDiv = (max-min)/255;
              window.intensBaseline = min;
              requestAnimationFrame(simpleDrawCanvas)
              
          }

          if (evt.key == "ArrowUp" || evt.keyCode == 38){
              var slice = parseInt(window.thectx.slider.value);
              slice += 1;
              if ((slice >= 0) && (slice <= window.thectx.slider.max)) {
                  window.thectx.slider.value = parseInt(slice);
                  drawCanvas(window.thectx);
              }
          }
          if (evt.key == "ArrowDown" || evt.keyCode == 40){
              var slice = parseInt(window.thectx.slider.value);
              slice -= 1;
              if ((slice >= 0) && (slice <= window.thectx.slider.max)) {
                  window.thectx.slider.value = parseInt(slice);
                  drawCanvas(window.thectx);
              }
          }
          if (evt.key == "F1" || evt.keyCode == 112){
              
              //if starts with #, then make zero
              //else display rows, cols, max slices, distance in x, y, z, 
              //volume per voxel. Total voxels. Max val, min val.
              var pixDim1 = window.thectx.niftiHeader["pixDims"][1].toFixed(3)
              var pixDim2 = window.thectx.niftiHeader["pixDims"][2].toFixed(3)
              var pixDim3 = window.thectx.niftiHeader["pixDims"][3].toFixed(3)

              if (window.upperLeftInfoBar.innerHTML[0]!="#"){
                  window.upperLeftInfoBar.innerHTML=("########Volume info####### <br>");
                  window.upperLeftInfoBar.innerHTML+=("Filename: "+String(window.thectx.fileName)+"<br>");
                  window.upperLeftInfoBar.innerHTML+=("Slices: "+String(parseInt(window.thectx.slider.max)+1)+"<br>");
                  window.upperLeftInfoBar.innerHTML+=("Rows: "+String(window.thectx.rows)+"<br>");
                  window.upperLeftInfoBar.innerHTML+=("Cols: "+String(window.thectx.cols)+"<br>");
                  window.upperLeftInfoBar.innerHTML+=("pixDim 1: "+String(pixDim1)+" mm <br>");
                  window.upperLeftInfoBar.innerHTML+=("pixDim 2: "+String(pixDim2)+" mm <br>");
                  window.upperLeftInfoBar.innerHTML+=("pixDim 3 (sl. thickness): "+String(pixDim3)+" mm <br>");
              }
              else{
                  window.upperLeftInfoBar.innerHTML=" "
              }
          }
          if (!evt.shiftKey && (evt.key == "*" || evt.keyCode == 106)){
            console.log('makes no sense using this since we have a button to delete the mask map')
            return
              memorizeSlice()
              
              var slice = parseInt(window.thectx.slider.value);
              var sliceSize = window.thectx.sliceSize;
              var sliceOffset = sliceSize * slice;
              var sliceMask = window.thectx.segData.slice(sliceOffset,sliceOffset+sliceSize)

              window.posx = mousePos["x"]
              window.posy = mousePos["y"] 

              window.posx = window.posx/window.scaleValue - window.translationX;
              window.posy = window.posy/window.scaleValue - window.translationY;

              var island = island2DFunction(sliceMask, window.posx, window.posy, window.thectx.rows, window.thectx.cols)

              segmValue=window.thectx.labels.currentLabel

              //makes sure to not delete locked
              for (var p=0; p<island.length; p+=1){
                  if (island[p]>0){
                      var segValueOfVoxel = window.thectx.segData[sliceOffset+p]
                      if (segValueOfVoxel>0){
                          var lockedStatus = window.thectx.labels[segValueOfVoxel].locked
                          if (!lockedStatus){
                              window.thectx.segData[sliceOffset+p] = segmValue
                          }
                      }
                      else{
                          window.thectx.segData[sliceOffset+p] = segmValue
                      }
                  }

                  //here deletion occurs
                  else if (sliceMask[p]>0){
                      var segValueOfVoxel = window.thectx.segData[sliceOffset+p]
                      var lockedStatus = window.thectx.labels[segValueOfVoxel].locked

                      //if same value as current label and unlocked, then delete
                      if (!lockedStatus && segmValue == segValueOfVoxel){
                          window.thectx.segData[sliceOffset+p] = 0
                      }
                  }
                  //this seems to never be relevant
                  //else{
                  //    window.thectx.segData[sliceOffset+p] = 0
                  //}
              }
              drawCanvas(window.thectx)
          }

          if (evt.key == "l"){
              window.posx = mousePos["x"]
              window.posy = mousePos["y"] 

              window.posx = window.posx/window.scaleValue - window.translationX;
              window.posy = window.posy/window.scaleValue - window.translationY;


              if (window.subSegmentation.mode==1){
                  if (!window.subSegmentation.activated){
                      window.subSegmentation.activated = true
                      window.subSegmentation.pos["1"]=[window.posx,window.posy]
                  }
                  else{
                      window.subSegmentation.activated = false
                      window.subSegmentation.pos["2"]=[window.posx,window.posy]
                      window.subSegmentation.mode=2
                      subsegment(1,2)
                  }
              }
              else if (window.subSegmentation.mode==2){
                  if (!window.subSegmentation.activated){
                      window.subSegmentation.activated = true
                      window.subSegmentation.pos["1"]=[window.posx,window.posy]
                  }
                  else{
                      window.subSegmentation.activated = false
                      window.subSegmentation.pos["2"]=[window.posx,window.posy]
                      window.subSegmentation.mode=1
                      subsegment(2,3)
                  }
              }


          }

          if (evt.shiftKey && (evt.key == "*" || evt.keyCode == 106)){

              //removes the island pointed on
              
              const slice = parseInt(window.thectx.slider.value);

              window.posx = mousePos["x"]
              window.posy = mousePos["y"] 

              window.posx = window.posx/window.scaleValue - window.translationX;
              window.posy = window.posy/window.scaleValue - window.translationY;

              const island = island3DFunction(window.thectx.segData, window.posx, window.posy, slice, window.thectx.rows, window.thectx.cols)

              const segmValue=window.thectx.labels.currentLabel
            let segValueOfVoxel, lockedStatus;

              //makes sure to not delete locked
              for (let p=0; p<island.length; p+=1){
                  if (island[p]>0){
                      segValueOfVoxel = window.thectx.segData[p]
                      if (segValueOfVoxel>0){
                          lockedStatus = window.thectx.labels[segValueOfVoxel].locked
                          if (!lockedStatus){
                              window.thectx.segData[p] = segmValue
                          }
                      }
                      else{
                          window.thectx.segData[p] = segmValue
                      }
                  }

                  //here deletion occurs
                  else if (window.thectx.segData[p]>0){
                      segValueOfVoxel = window.thectx.segData[p]
                      lockedStatus = window.thectx.labels[segValueOfVoxel].locked

                      //if same value as current label and unlocked, then delete
                      if (!lockedStatus && segmValue == segValueOfVoxel){
                          window.thectx.segData[p] = 0
                      }
                  }
                  //this seems to never be relevant
                  //else{
                  //    window.thectx.segData[sliceOffset+p] = 0
                  //}
              }
              drawCanvas(window.thectx)
          }

          if (evt.key == "<"){

              memorizeSlice()

              const slice = parseInt(window.thectx.slider.value);
              const sliceSize = window.thectx.sliceSize;
              const sliceOffset = sliceSize * slice;
              const sliceMask = window.thectx.segData.slice(sliceOffset,sliceOffset+sliceSize)

              window.posx = mousePos["x"]
              window.posy = mousePos["y"] 

              window.posx = window.posx/window.scaleValue - window.translationX;
              window.posy = window.posy/window.scaleValue - window.translationY;

              const do0 = true;
              const threshold = true;

              let island;

              if (!window.thresholdActivated){
                  island = island2DFunction(sliceMask, window.posx, window.posy, window.thectx.rows, window.thectx.cols, do0)
              }
              else {
                  const imageData = window.thectx.typedData.slice(sliceOffset,sliceOffset+sliceSize)
                  island = island2DFunction(sliceMask, window.posx, window.posy, window.thectx.rows, window.thectx.cols, do0, threshold, imageData)
              }

              const segmValue=window.thectx.labels.currentLabel

              for (var p=0; p<island.length; p+=1){
                  if (island[p]>0){
                      var segValueOfVoxel = window.thectx.segData[sliceOffset+p]
                      if (segValueOfVoxel>0){
                          var lockedStatus = window.thectx.labels[segValueOfVoxel].locked
                          if (!lockedStatus){
                              window.thectx.segData[sliceOffset+p] = segmValue
                          }
                      }
                      else {
                          window.thectx.segData[sliceOffset+p] = segmValue
                      }
                  }
              }

              drawCanvas(window.thectx)
          }

      })



        window.softSlice.activate = function(thickness, ratio, centerPoint=0, type="original", lThr="no", uThr="no", sumType="mip"){
            softSlice.thickness = parseFloat(thickness)
            softSlice.ratio = parseFloat(ratio)
            softSlice.type = type
            softSlice.centerPoint = parseFloat(centerPoint)
            softSlice.lThr = parseFloat(lThr)
            softSlice.uThr = parseFloat(uThr)
            softSlice.sumType = sumType
            softSlice.draw = true
            requestAnimationFrame(simpleDrawCanvas)
        }

        window.softSlice.deactivate = function(){
            softSlice.draw = false
            requestAnimationFrame(simpleDrawCanvas)
        }

        window.softSlice.createOneSlice = function(){

            // th_mm = thickness in mm
            // r = ratio of the furthest slice included
            // type = "original" for both up/down, "up" and "down"
            // c = center point
            // lThr, uThr = lower/upper threshold

            let thicknessOneSlice = parseFloat(thectx.niftiHeader["pixDims"][3].toFixed(3))
            let slices
            let ratio
            let currentSlice = parseInt(thectx.slider.value) //can be 0
            let totalSlices = parseInt(thectx.slider.max)+1 //includes 0
            let sliceSize = thectx.sliceSize
            let typedData = thectx.typedData
            let sliceOffset = thectx.sliceSize * currentSlice
            let slicesToUse, slicesToUseUp, slicesToUseDown
            let ratioCounter = 1 //initial value for ratio

            let th_mm = softSlice.thickness
            let r = softSlice.ratio
            let type = softSlice.type
            let c = softSlice.centerPoint
            let lThr = softSlice.lThr
            let uThr = softSlice.uThr
            let sumType = softSlice.sumType
            let multFactor, multFactorDivBySlicesToUse

            if (type == "up" || type == "down"){
                slices = Math.round((th_mm-thicknessOneSlice)/thicknessOneSlice)
                //"slices" does not include "center slice"
            }
            else if (type == "original"){

                //for example 40 mm, with 3 mm thick slices
                //that means we want ((40-3)/3)/2 ~ 6 from each side, meaning
                //the current slice + 6 slices above + 6 below = sum of 13 slices = 39 mm.

                slices = Math.round(((th_mm - thicknessOneSlice)/thicknessOneSlice)/2)
                //"slices" does not include "center slice"
                if (slices<1){
                    console.log("error, 0 or lower in softslice function")
                    return
                }
            }
            else{
                console.log("error, wrong type in softSlice function")
                return
            }

            //recalculate ratio

            ratio = r**(1/slices)
            //so if 2 slices, then first will have ratio = 1*ratio
            //2nd will have ratio = 1*ratio*ratio, this will be same as initial r


            if (sumType=="mean"){
                multFactor = 1/(ratio**(slices/2))
            }


            
            if (type == "up"){
                //figure out nr of actual slices to use (can be restricted by volume)
                if ((currentSlice+slices)<totalSlices){
                    slicesToUse = slices
                }
                else{
                    slicesToUse = totalSlices - currentSlice - 1
                    multFactor = 1/(ratio**(slicesToUse/2))
                }

                if (sumType=="mean"){
                    //to do this division only once
                    multFactorDivBySlicesToUse = multFactor/slicesToUse
                }
                
                //create new empty array, the size of one image
                //for each of axial pixelpos (starting with current):
                //  set initial max 
                //  for each slice(total is slices+1):
                //      recalculate ratioCounter
                //      subtract centerpoint
                //      calculate resulting pixel value
                //      if result is higher than max, then it is max
                //  add back centerpoint to max
                //  add max as the final value of that position

                let finalArray = new Float32Array(thectx.sliceSize)
                let realPixPos, maxVal, pixVal
                
                for (let p = 0; p<finalArray.length; p++) {
                    if (sumType=="mip"){
                        maxVal = -1000000000000000
                    }
                    else if (sumType=="mean"){
                        maxVal = 0
                    }
                    else if (sumType=="minip"){
                        maxVal = 1000000000000000
                    }
                    for (let s = 1; s < slicesToUse+1; s++) {
                        realPixPos = sliceOffset+(s*sliceSize)+p
                        pixVal = typedData[realPixPos]
                        if (lThr!="no"){
                            if (pixVal<lThr){
                                pixVal=lThr
                            }
                        }
                        if (uThr!="no"){
                            if (pixVal>uThr){
                                pixVal=uThr
                            }
                        }
                        pixVal-=c
                        ratioCounter = ratio**s

                        if (sumType=="mip"){
                            if (pixVal>0){
                                pixVal*=ratioCounter
                            }
                            else {
                                pixVal/=ratioCounter
                            }

                            if (pixVal>maxVal){
                                maxVal = pixVal
                            }
                        }

                        else if (sumType=="minip"){
                            //note the name is still maxVal, but here it's min
                            if (pixVal<0){
                                pixVal*=ratioCounter
                            }
                            else {
                                pixVal/=ratioCounter
                            }

                            if (pixVal<maxVal){
                                maxVal = pixVal
                            }
                        }

                        else if (sumType=="mean"){
                            //note the name is still maxVal, but here it's mean
                            pixVal*=ratioCounter

                            maxVal += pixVal*multFactorDivBySlicesToUse

                        }

                    }
                    maxVal+=c
                    finalArray[p] = maxVal
                }
                return finalArray
            }


            else if (type == "down"){
                if ((currentSlice-slices)>=0){
                    slicesToUse = slices
                }
                else{
                    slicesToUse = currentSlice
                    multFactor = 1/(ratio**(slicesToUse/2))
                }

                if (sumType=="mean"){
                    //to do this division only once
                    multFactorDivBySlicesToUse = multFactor/slicesToUse
                }

                let finalArray = new Float32Array(thectx.sliceSize)
                let realPixPos, maxVal, pixVal
                
                for (let p = 0; p<finalArray.length; p++) {
                    if (sumType=="mip"){
                        maxVal = -1000000000000000
                    }
                    else if (sumType=="mean"){
                        maxVal = 0
                    }
                    else if (sumType=="minip"){
                        maxVal = 1000000000000000
                    }
                    for (let s = 1; s < slicesToUse+1; s++) {
                        realPixPos = sliceOffset-(s*sliceSize)+p
                        pixVal = typedData[realPixPos]

                        if (lThr!="no"){
                            if (pixVal<lThr){
                                pixVal=lThr
                            }
                        }
                        if (uThr!="no"){
                            if (pixVal>uThr){
                                pixVal=uThr
                            }
                        }
                        pixVal-=c
                        ratioCounter = ratio**s

                        if (sumType=="mip"){
                            if (pixVal>0){
                                pixVal*=ratioCounter
                            }
                            else {
                                pixVal/=ratioCounter
                            }

                            if (pixVal>maxVal){
                                maxVal = pixVal
                            }
                        }

                        else if (sumType=="minip"){
                            //note the name is still maxVal, but here it's min
                            if (pixVal<0){
                                pixVal*=ratioCounter
                            }
                            else {
                                pixVal/=ratioCounter
                            }

                            if (pixVal<maxVal){
                                maxVal = pixVal
                            }
                        }
                        
                        else if (sumType=="mean"){
                            //note the name is still maxVal, but here it's mean
                            pixVal*=ratioCounter

                            maxVal += pixVal*multFactorDivBySlicesToUse
                        }

                    }
                    maxVal+=c
                    finalArray[p] = maxVal
                }
                return finalArray
            }

            else if (type == "original"){
                if ((currentSlice+slices)<totalSlices){
                    slicesToUseUp = slices
                }
                else{
                    slicesToUseUp = totalSlices - currentSlice - 1
                }
                if ((currentSlice-slices)>=0){
                    slicesToUseDown = slices
                }
                else{
                    slicesToUseDown = currentSlice
                }

                let finalArray = new Float32Array(thectx.sliceSize)
                let realPixPos, maxVal, pixVal

                for (let p = 0; p<finalArray.length; p++) {

                    if (sumType=="mip"){
                        maxVal = -1000000000000000
                    }
                    else if (sumType=="mean"){
                        maxVal = 0
                    }
                    else if (sumType=="minip"){
                        maxVal = 1000000000000000
                    }

                    for (let s = 1; s < slicesToUseDown+1; s++) {
                        realPixPos = sliceOffset-(s*sliceSize)+p
                        pixVal = typedData[realPixPos]
                        if (lThr!="no"){
                            if (pixVal<lThr){
                                pixVal=lThr
                            }
                        }
                        if (uThr!="no"){
                            if (pixVal>uThr){
                                pixVal=uThr
                            }
                        }
                        pixVal-=c
                        ratioCounter = ratio**s
                        if (sumType=="mip"){
                            if (pixVal>0){
                                pixVal*=ratioCounter
                            }
                            else {
                                pixVal/=ratioCounter
                            }

                            if (pixVal>maxVal){
                                maxVal = pixVal
                            }
                        }

                        else if (sumType=="minip"){
                            //note the name is still maxVal, but here it's min
                            if (pixVal<0){
                                pixVal*=ratioCounter
                            }
                            else {
                                pixVal/=ratioCounter
                            }

                            if (pixVal<maxVal){
                                maxVal = pixVal
                            }
                        }
                        
                        else if (sumType=="mean"){
                            //note the name is still maxVal, but here it's mean
                            pixVal*=ratioCounter

                            maxVal += pixVal/slicesToUse

                        }
                    }

                    //here going from s = 0, to include center slice
                    for (let s = 0; s < slicesToUseUp+1; s++) {
                        realPixPos = sliceOffset+(s*sliceSize)+p
                        pixVal = typedData[realPixPos]
                        if (lThr!="no"){
                            if (pixVal<lThr){
                                pixVal=lThr
                            }
                        }
                        if (uThr!="no"){
                            if (pixVal>uThr){
                                pixVal=uThr
                            }
                        }
                        pixVal-=c
                        ratioCounter = ratio**s
                        if (sumType=="mip"){
                            if (pixVal>0){
                                pixVal*=ratioCounter
                            }
                            else {
                                pixVal/=ratioCounter
                            }

                            if (pixVal>maxVal){
                                maxVal = pixVal
                            }
                        }

                        else if (sumType=="minip"){
                            //note the name is still maxVal, but here it's min
                            if (pixVal<0){
                                pixVal*=ratioCounter
                            }
                            else {
                                pixVal/=ratioCounter
                            }

                            if (pixVal<maxVal){
                                maxVal = pixVal
                            }
                        }
                        
                        else if (sumType=="mean"){
                            //note the name is still maxVal, but here it's mean
                            pixVal*=ratioCounter

                            maxVal += pixVal/slicesToUse

                        }
                    }

                    maxVal+=c
                    finalArray[p] = maxVal
                }
                return finalArray

            }

        }



      $("#sliceThr").on("slide", function($slider) {
        let sliderValue = $slider.value; 
        $('#minSliceAiThrText').val(sliderValue[0]);
        $('#maxSliceAiThrText').val(sliderValue[1]);
      });




      $('body').on('keydown', function(e) {
          
          //confirm dialog is opened
          if( $('.jconfirm').length ){
              e.stopPropagation()
          }
          //bootstrap modal already opened
          if( ($('#segmentationTypes').data('bs.modal') || {})._isShown){
              e.stopPropagation()
          }
      });

      $("#sliceThr").on('change', function(event){
          const {oldValue, newValue} = event.value;
          if( oldValue[0] !== newValue[0] ){
              changeSlice(newValue[0]);
          }else if( oldValue[1] !== newValue[1] ){
              changeSlice(newValue[1]);
          }
      });


      //threshold min input box change
      $('#minSliceAiThrText').on('input', function(event){
          
          let value = $(this).val();
          if( !isNaN(value) && value !== ''){
              thrSliderSlice.slider('setValue',[ parseInt(value), thrSliderSlice.slider('getValue')[1]], false, true);
              changeSlice(parseInt(value))
          }
      })
      $('#maxSliceAiThrText').on('input', function(e){
        
          let value = $(this).val();
          if( !isNaN(value) && value !== ''){
              thrSliderSlice.slider('setValue',[thrSliderSlice.slider('getValue')[0], parseInt(value)], false, true);
              changeSlice(parseInt(value))
          }
      })


      //sets current slice to the min or max threshold ai values so that the user can navigate throught the slices normally and set the corresponding min or max
      $('.sliceAiThrGroup .append-btn').on('click', function(){
          //get the input next to the button clicked
          const $thisInput = $(this).closest('.input-group').find('input');
          //set the current slice to this input
          $thisInput.val(thectx.slider.value);
          //get the other one
          const $otherInput = $('.sliceAiThrGroup input').not($thisInput);
          //array with the range sorted in ascending order
          const range = [parseInt($thisInput.val()), parseInt($otherInput.val())].sort(function(a, b){return a-b});
          //set the slider range with the current values (one of them changed)
         
          thrSliderSlice.slider('setValue', [range[0], range[1]], false, true);
      })



      //reset threshold
      $('#resetThreshold').on('click', function(e){
          thrSlider.slider('setValue',[thrSliderMin,thrSliderMax], true, true);
      })


      //threshold slide event
      $("#thr").on("slide", function($slider) {
        let sliderValue = $slider.value; //[-2345, 3456]
        $('#minThrText').val(sliderValue[0]);
        $('#maxThrText').val(sliderValue[1]);
        changeThresh();
      });


      //threshold min input box change
      $('#minThrText').on('input', function(event){
          
          let value = $(this).val();
          if( !isNaN(value) && value !== ''){
              thrSlider.slider('setValue',[ parseFloat(value), thrSlider.slider('getValue')[1]], false, true);
          }
      })
      $('#maxThrText').on('input', function(e){
        
          let value = $(this).val();
          if( !isNaN(value) && value !== ''){
              thrSlider.slider('setValue',[thrSlider.slider('getValue')[0], parseFloat(value)], false, true);
          }
      })



      //reset pointer size
      $('#resetPointerSize').on('click', function(e){
          resetPointerSize(); //original function, sets size to 20
          //sync the size on the input with the one in the slider
          pointerSizeSlider.slider('setValue',$('#pointerSizeText').val());
      })


      //threshold slide event
      $("#pointerSizeText").on("slide", function($slider) {
        changePointerSize();
      });



      //reset mask opacity
      $('#resetMaskOpacity').on('click', function(e){
          resetMaskOpacity(); //original function, sets size to 20
          //sync the size on the input with the one in the slider
          maskOpacitySlider.slider('setValue',$('#maskOpacityText').val());
      })



      //threshold slide event
      $("#maskOpacityText").on("slide", function($slider) {
          changeMaskOpacity();
      });





      //toggle on/off button with sync to checkbox target
      $('.toolbar-toggle-btn').on('click', function(){
       
          let value = $(this).data('toggle-value');
          let target = $(this).data('toggle-targetid');
          //hide one and show the other by toggling inactive in both buttons
          $(this).parent().find('.toolbar-toggle-btn').toggleClass('inactive');
          //sync to hidden checkbox that controls other functions
          $('#'+target).prop( "checked", value).trigger('change');
      });





      //make label next to the toggle button act like the active button when clicked
      $('.toolbar-toggle-btn-label').on('click', function(){
          $(this).parent().find('.toolbar-toggle-btn').not('.inactive').trigger('click');
      });





      $('#saveSegmentationButton').on('click', function(){
          //create the buttons object so it can have an optional button to overwrite current segmentation
          let buttons = {
              formSubmit: {
                  text: 'Save',
                  btnClass: 'btn btn-red pb-1 pt-2',
                  action: function () {
                      var name = this.$content.find('.saveSegmentationInputName').val();
                      if(!name){
                          $.alert('provide a valid name');
                          return false;
                      }
                      uploadSegmentationFile(name, false) //don't override existing segmentation (if exists)
                  }
              }
            
          }

          //when a segmentation exists we can override the file
          if( segFileName ){
              buttons.overide = {
                  text: 'Save (overwrite)',
                  btnClass: 'btn btn-default pb-1 pt-2',
                  action: function () {
                      var name = this.$content.find('.saveSegmentationInputName').val();
                      if(!name){
                          $.alert('provide a valid name');
                          return false;
                      }
                      uploadSegmentationFile(name, true) //override existing segmentation
                  }
              }
          }

          buttons.cancel= {
              text: 'Cancel',
              btnClass: 'btn btn-default pb-1 pt-2'
              //close
          }

          //get dialog template
          let contentConfirm = $('#saveSegmentationModal').html()
          //get the segmentation loaded
          const loadedSeg = segList.find(s => s.fileName === segFileName)
          //update the title input
          if(loadedSeg){
              contentConfirm = contentConfirm.replace(/\$\$/g, loadedSeg.studyPrettyName)
          }else{
              contentConfirm = contentConfirm.replace(/\$\$/g, 'My segmentation')
          }
      
          $.confirm({
              columnClass: 'col-lg-6 col-md-8 col-sm-12',
              title: 'Save Segmentation Mask',
              content:  contentConfirm,
              buttons: buttons
          });
        
      })
      
  
      $('#seg-layers-div').on('click', '.seg-layers', function(e){
          
          let $clickedElement = $(e.target);

          if($clickedElement.hasClass('mask-value-div')){
              //deselect other layers
              $('.seg-layers.selected').removeClass('selected');

              let segNumber = $(this).data('seg-number');
              //select this layer
              $(`.seg-layers[data-seg-number='${segNumber}']`).addClass('selected');

              lockLabel(thectx.labels.currentLabel);
              activateOtherLabelDiv(segNumber);
              unlockLabel(thectx.labels.currentLabel);
              thectx.DG.full.fill(0);
              draw(vis_canvas, posx, posy);
          }else{
              //buttons are handled separately
              e.preventDefault();
              return;
          }
      });

      //the div inside the layer with the labels also selects the layer
      $('#seg-layers-div').on('click', '.seg-layers .segmentation-labels', function(e){
          e.stopPropagation();
          $(this).closest('.mask-value-div').trigger('click');
      });
      //same for mask value
      $('#seg-layers-div').on('click', '.seg-layers .mask-value', function(e){
          e.stopPropagation();
          $(this).closest('.mask-value-div').trigger('click');
      });
      
      
      $('#seg-layers-div').on('click', '.seg-select-type', function(){
          const   layerCont = $(this).closest('.seg-layers'),
                  maskNumber = layerCont.data('seg-number'),
                  maskType = layerCont.find(`#type${maskNumber}-value`).val(),
                  maskSubtype = layerCont.find(`#subtype${maskNumber}-value`).val(),
                  maskModifier = layerCont.find(`#modifier${maskNumber}-value`).val()
        
          //set the mask number in hidden input of modal so we can get back to the mask being edited after it's closed
          $('#segmentation-selected-mask-value').val(maskNumber)

          //select the mask values previously set
          if( maskType ){
              $(`#segmentationTypes .list-group-item.list-type[data-value="${maskType}"`).addClass('selected')
          }
          if( maskSubtype ){
              $(`#segmentationTypes .list-group-item.list-subtype[data-value="${maskSubtype}"`).addClass('selected')
            
          }
          if( maskModifier ){
              $(`#segmentationTypes .list-group-item.list-modifier[data-value="${maskModifier}"`).addClass('selected')
          }
          

          $('#segmentationTypes').modal()
      })




      //click in color layer to choose new color (don't need to do anything because it's default behaviour)
      $('#seg-layers-div').on('click', '.color-picker', function(e){
          e.stopPropagation()
          // $(this).parent().find('input.color-picker').trigger('input');
          
      });


      //color has been choosen
      $('#seg-layers-div').on('input', '.color-picker', function(e){
          let layerNumber = $(this).closest('.seg-layers').data('seg-number');
          
          if ( !colorChangeInProgress ){
              colorChangeInProgress = true;
              var rgb = hexToRgb($(this).val());
              
              thectx.labels[layerNumber].colormap = [rgb["r"], rgb["g"], rgb["b"]]
              $(this).closest('.seg-color').css('background-color',$(this).val());
              visualizeMaskData();
              draw(vis_canvas, posx, posy);
              setTimeout(function(){
                colorChangeInProgress = false;
              },0)
            }
      });



      //lock segmentation layer
      $('#seg-layers-div').on('click', '.seg-clear', function(e){
          
          let segNumber = $(this).closest('.seg-layers').data('seg-number');

          //select this layer
          lockLabel(thectx.labels.currentLabel);
          activateOtherLabelDiv(segNumber);
          unlockLabel(thectx.labels.currentLabel);
          thectx.DG.full.fill(0);

          var slice = thectx.slider.value;
          var sliceSize = thectx.sliceSize;
          var sliceOffset = sliceSize * slice;

          try{
              for (var p=0; p<sliceSize; p++){
                  var value = thectx.DG.full[sliceOffset+p]
                  if (value!=0){
                      thectx.DG.full[sliceOffset+p] = 0
                  }   
              }
          }catch{}

          for (var p=0; p<sliceSize; p++){
              var value = thectx.segData[sliceOffset+p]
              if (value!=0){
                  var segValueOfVoxel = thectx.segData[sliceOffset+p]
                  if (segValueOfVoxel>0){
                      var lockedStatus = thectx.labels[segValueOfVoxel].locked
                      if (!lockedStatus){
                          thectx.segData[sliceOffset+p] = 0
                      }
                  }
              }
          }
          visualizeMaskData()
          draw(vis_canvas, posx, posy);
          activateOtherLabelDiv(segNumber);
      });





      $('#seg-layers-div').on('click', '.seg-delete', function(){
          //1 layer must exist
          if( $('#seg-layers-div .seg-layers').length === 1 ) return;

          let segNumber = $(this).closest('.seg-layers').data('seg-number');

          //make a copy of the labels in ctx
          let ctxLabels = Object.assign({}, thectx.labels);

          delete thectx.labels[segNumber.toString()];
          $(`#seg-layers-div #div${segNumber}`).detach();
          //correct checkBoxValueCounter
          checkBoxValueCounter--

          //delete the mask value from segdata
          thectx.segData = thectx.segData.map (p =>{
              return p === segNumber ? 0 : p;
          });  
        
          var slice = thectx.slider.value;
          var sliceSize = thectx.sliceSize;
          var sliceOffset = sliceSize * slice;
        
          //correct old numbers
          $('#seg-layers-div .seg-layers').each( function(i, layer){
              let oldNumber = $(layer).data('seg-number');
              let newNumber = i + 1;
            
              //save segmentation codes selected
              //codes
              let segCodes = [
                  $(layer).find( `#type${oldNumber}-value`).val(),
                  $(layer).find( `#subtype${oldNumber}-value`).val(),
                  $(layer).find( `#modifier${oldNumber}-value`).val()
              ]

              if(oldNumber === newNumber) return true; //continue

              thectx.labels[newNumber.toString()] = ctxLabels[oldNumber.toString()];
              if( typeof thectx.labels[oldNumber.toString()] !== 'undefined' ){
                  delete thectx.labels[oldNumber.toString()];
              }

              try{
                  thectx.DG.full = thectx.DG.full.map (p =>{
                      return p === oldNumber ? newNumber : p;
                  });
              }catch{}
              
              thectx.segData = thectx.segData.map (p =>{
                  return p === oldNumber ? newNumber : p;
              });
            
              //save color
              let oldColor = $(layer).find('.color-picker').val();
              $(layer).detach();
              //every time a layer is deleted we need to correct this (consider using some other mean to obtain this value like a function)
              checkBoxValueCounter--
              addSegmentationLayer(segCodes,newNumber,oldColor);
          });
          
          
        
          

          //select first layer
          thectx.labels.currentLabel = 1;
          $($('#seg-layers-div .seg-layers')[0]).find('.mask-value-div').trigger('click');

          visualizeMaskData();
          draw(vis_canvas, posx, posy);
          activateOtherLabelDiv(1);
      });




      //select/unselect rows from seg list dialog
      $('body').on('click', '.seg-load', function(){
          $('.seg-load').not($(this)).removeClass('selected')
          $(this).toggleClass('selected')
          
          if( $('.seg-load.selected').length){
              $('.seg-load-button').prop('disabled', false)
          }else{
              $('.seg-load-button').prop('disabled', true)
          }
        
      })

      

      //close some modals (moved this function here because more elements with class close would disrupt the behaviour of original functions)
      $('.close').on('click', function(){
          $(this).closest('.modal').hide()
      })



      //search in segmentation label select (only subtypes)
      $("#segmentationTypesSearch").on("keyup", function() {
          //searched text
          var value = $(this).val().toLowerCase();
          $("#segmentationTypes li.list-group-item.list-subtype").not('.disabled').filter(function() {
              //don't filter selected items
              if( !$(this).hasClass('selected') ){
                  $(this).toggle( $(this).text().toLowerCase().indexOf(value) > -1)
              }
          });
          //scroll subtype div to show selected element
          scrollSubtypeDivToShowSelected()
      });










      //toggle selection in segmentation list select
      $('#segmentationTypes .list-group-item').on('click', function(){
          $(this).siblings().removeClass('selected')
          $(this).toggleClass('selected')
          

          //type selected
          let typeSelected = $('#segmentationTypes .list-group-item.list-type.selected').data('value')
          let subtypeSelected = $('#segmentationTypes .list-group-item.list-subtype.selected').data('value')
          let modifierSelected = $('#segmentationTypes .list-group-item.list-modifier.selected').data('value')

          //clicked type 
          if( $(this).hasClass('list-type')){
              //$('#segmentationTypes .list-group-item.list-subtype.selected').removeClass('selected')
              //$('#segmentationTypes .list-group-item.list-modifier.selected').removeClass('selected')

              //is selected
              if( typeSelected ){
                  $('#segmentationTypes .list-group-item.list-subtype').each(function(i, el){
                      if( $(el).data('type') == typeSelected ){
                          $(el).removeClass('disabled')
                      }else{
                          $(el).removeClass('selected')
                          $(el).addClass('disabled')
                      }
                  })

              //unselected
              }else{
                  $('#segmentationTypes .list-group-item.list-subtype').each(function(i, el){
                      $(el).removeClass('selected')
                      $(el).removeClass('disabled')
                  }) 
              }
              
              //remove selected modifier and hide modifier (only show when )
              //also if type and subtype are selected we should check if modifiers exist for this subtype
              if( $('#segmentationTypes .list-group-item.list-subtype.selected').length ){
          
                  let subType = getSegSubtype(typeSelected, subtypeSelected)

                  if( subType && subType.modifier){
                      let modifiers = subType.modifier.map(s=>s.code) //['234234','23423423',...]
                      
                      $('#segmentationTypes .list-group-item.list-modifier').each(function(i, mod){
                        
                          if( modifiers && modifiers.includes( $(mod).data('value').toString() ) ){
                              $(mod).removeClass('disabled')
                          }else{
                              $(mod).addClass('disabled')
                          }
                      })

                  }else{
                    $('#segmentationTypes .list-group-item.list-modifier').addClass('disabled') 
                  }
              }else{
                  $('#segmentationTypes .list-group-item.list-modifier').addClass('disabled')
                  $('#segmentationTypes .list-group-item.list-modifier').removeClass('selected')
              }

              //make sure the search text filters visible subtypes 
              $("#segmentationTypesSearch").trigger('keyup')
              //scroll subtype div to show selected element
              scrollSubtypeDivToShowSelected()
            

          //clicked subtype
          }else if( $(this).hasClass('list-subtype')){
              
              //$('#segmentationTypes .list-group-item.list-type.selected').removeClass('selected')
              $('#segmentationTypes .list-group-item.list-modifier.selected').removeClass('selected')

              //is selected
              if( subtypeSelected ){
                  let typeInSubtype = $('#segmentationTypes .list-group-item.list-subtype.selected').data('type')
                  $(`#segmentationTypes .list-group-item.list-type[data-value="${typeInSubtype}"`).addClass('selected')
                  $('#segmentationTypes .list-group-item.list-subtype').each(function(i, el){
                      if( $(el).data('type') == typeInSubtype ){
                          $(el).removeClass('disabled')
                      }else{
                          $(el).addClass('disabled')
                      }
                  })

                  let subType = getSegSubtype(typeInSubtype, subtypeSelected)
              
                  if( subType && subType.modifier){
                      let modifiers = subType.modifier.map(s=>s.code) //['234234','23423423',...]
                      
                      $('#segmentationTypes .list-group-item.list-modifier').each(function(i, mod){
                        
                          if( modifiers && modifiers.includes( $(mod).data('value').toString() ) ){
                              $(mod).removeClass('disabled')
                          }else{
                              $(mod).addClass('disabled')
                          }
                      })

                  }else{
                    $('#segmentationTypes .list-group-item.list-modifier').addClass('disabled') 
                  }
              
              //unselected
              }else{
                  $('#segmentationTypes .list-group-item.list-modifier').addClass('disabled') 
              }
          }

          


          typeSelected = $('#segmentationTypes .list-group-item.list-type.selected').data('value')
          subtypeSelected = $('#segmentationTypes .list-group-item.list-subtype.selected').data('value')
          modifierSelected = $('#segmentationTypes .list-group-item.list-modifier.selected').data('value')

          segCodeText = translateSegCode(typeSelected, subtypeSelected, modifierSelected)
        
          //write result in footer badges
          $('#segmentationTypes .seg-footer-type').html(segCodeText[0])
          $('#segmentationTypes .seg-footer-subtype').html(segCodeText[1])
          $('#segmentationTypes .seg-footer-modifier').html(segCodeText[2])

      })


      //segmentation type/subtype/modifier was selected
      $('#segmentation-select-button').on('click', function(){
          let segCode = [
              $('#segmentationTypes .list-group-item.list-type.selected').data('value') || '',
              $('#segmentationTypes .list-group-item.list-subtype.selected').data('value') || '',
              $('#segmentationTypes .list-group-item.list-modifier.selected').data('value') || ''
          ] //ex: [85756007, 360592004, ""]

          segCodeText = translateSegCode(segCode[0], segCode[1], segCode[2]) //ex: ["Tissue", "Systemic vein", ""]

          //get the mask value we're editing
          let maskNumber = $('#segmentation-selected-mask-value').val()
          //mask values start at 1
          if(maskNumber){
              //codes
              $(`#type${maskNumber}-value`).val(segCode[0])
              $(`#subtype${maskNumber}-value`).val(segCode[1])
              $(`#modifier${maskNumber}-value`).val(segCode[2])
              //text
              $(`#type${maskNumber}-text`).text(segCodeText[0])
              $(`#subtype${maskNumber}-text`).text(segCodeText[1])
              $(`#modifier${maskNumber}-text`).text(segCodeText[2])
          }

          //close modal
          $('#segmentationTypes').modal('hide')
      })





      //when modal segmentation select closes clean the selection and search box
      $('#segmentationTypes').on('hidden.bs.modal', function (e) {
          //clear the segmentation modal select
          $('#segmentationTypes .list-group-item.list-type.selected').removeClass('selected')
          $('#segmentationTypes .list-group-item.list-subtype.selected').removeClass('selected')
          $('#segmentationTypes .list-group-item.list-modifier.selected').removeClass('selected')
          $("#segmentationTypesSearch").val('').trigger('keyup')
          $('#segmentation-selected-mask-value').val('')
      })


      //when modal segmentation select shows scroll subtype to selected if any or show first one
      $('#segmentationTypes').on('shown.bs.modal', function (e) {
          scrollSubtypeDivToShowSelected()
      })



      $('.minimize-left-panel').on('click', function(){
          $(this).closest('.toolbar-panel').addClass('minimize');
      });
      $('.maximize-left-panel').on('click', function(){
          $('#toolbar-left').removeClass('minimize');
      });
      $('.minimize-right-panel').on('click', function(){
          $(this).closest('.toolbar-panel').addClass('minimize');
          //move slider to the right border of the screen
          const currentRight = parseInt($('#myRange').css('right').slice(0,-2));
          const newRight = String(currentRight - toolbarWidth)+'px';
          $('#myRange').css('right', newRight);
      });
      $('.maximize-right-panel').on('click', function(){
          $('#toolbar-right').removeClass('minimize');
          //move slider back to original position on the left to the right panel
          const currentRight = parseInt($('#myRange').css('right').slice(0,-2));
          const newRight = String(currentRight + toolbarWidth)+'px';
          $('#myRange').css('right', newRight);
      });

      //ai model changed, need to load it again
      $('#aiModelSelect').on('change', function(){
          //reset model progress
          resetProgressMeter();
          //hide ai basic panel
          $('.ai-basic').hide();
          //hide ai standard panel
          $('.ai-standard').hide();
          //hide ai deepgrow panel
          $('.ai-deep-grow').hide();
      })

    
    
        fitToScreen()


    },
    __initAfterCtx(event){
        //this function is also called after the segmentation is loaded but in this case we don't need below code
        if(window.segmentationLoaded){
            
            //seg layers are loaded as they first appear in arraybuffer so they can be wrongly sorted (ex: mask 2 shows on first voxel then mask 1)
            //this function will sort correctly based on the mask numbers
            sortMaskLayerRows()
            return;
        }
 
        console.log('ctx ready');
        let ctx =  event.detail,
            maxVoxelValue,
            minVoxelValue,
            firstVoxel = true;

        //get max & min values for all voxel images loaded
        ctx.typedData.forEach(voxel => {
            if(voxel> maxVoxelValue || firstVoxel){
                maxVoxelValue = voxel;
            }
            if(voxel< minVoxelValue || firstVoxel){
                minVoxelValue = voxel;
            }
            if(firstVoxel) firstVoxel = !firstVoxel;

        });

       

        //max/min values as integer
        window.thrSliderMin = Math.floor(minVoxelValue);
        window.thrSliderMax = Math.ceil(maxVoxelValue);
        
        window.lowerThreshold = Math.floor(window.minVoxelValue);
        window.upperThreshold = Math.ceil(window.maxVoxelValue);
        $('#minThrText').val(window.lowerThreshold)
        $('#maxThrText').val(window.upperThreshold)
        
        //define a 100 steps interval
        let step = 0.01;//Math.round( (upperThreshold-lowerThreshold)/100 );

        //initiate sliders
        //threshold
        window.thrSlider = $("#thr").slider({
            id: "sliderThr",
            min: window.thrSliderMin,
            max: window.thrSliderMax,
            step: 1,
            range: true,
            value: [window.thrSliderMin, window.thrSliderMax],
            enabled:true,
            tooltip:'hide',
            //tooltip_position:'bottom'
        });
 
        //pointer size
        window.pointerSizeSlider = $("#pointerSizeText").slider({
            id: "slidePointerSizeText",
            min: 0.02,
            max: 500,
            step: 0.1,
            value: $("#pointerSizeText").val(),
            enabled:true,
            scale: 'logarithmic',
            tooltip:'show',
            tooltip_position:'bottom'
        });
        $("#pointerSizeText").slider('relayout')
        //mask OpacityS
        window.maskOpacitySlider = $("#maskOpacityText").slider({
            id: "slideMaskOpacityText",
            min: 0.1,
            max: 1,
            step: 0.1,
            value: $("#maskOpacityText").val(),
            enabled:true,
            tooltip:'show',
            tooltip_position:'bottom'
        });

        //ai slice threshold
        //$('#minSliceAiThrText').val( parseInt(thectx.slider.min | 0) );
        window.thrSliderSliceMin = parseInt(window.thectx.slider.min || 0) ;
        window.thrSliderSliceMax = parseInt(window.thectx.slider.max || 0) ;
        
        window.thrSliderSlice = $("#sliceThr").slider({
            id: "sliderSliceThr",
            min: window.thrSliderSliceMin,
            max: window.thrSliderSliceMax,
            step: 1,
            range: true,
            value: [window.thrSliderSliceMin, window.thrSliderSliceMax],
            enabled:true,
            tooltip:'hide',
            //tooltip_position:'bottom'
        });

        $('#minSliceAiThrText').val(window.thrSliderSliceMin)
        $('#maxSliceAiThrText').val(window.thrSliderSliceMax)


        //turn threshold range on by default
        if( !$('#threshChBox').is(":checked")){    
            $('#threshChBox').prop("checked", true)  
        } 


        //because canvas ocupies fullscreen we need to adjust initialy the zoom and position of the image so that it dosen't overscale behond screen limits
        centerImageAndFitToAvailableSpace();
    },
    dragover(event) {
      event.preventDefault();
        
        //prevent drawing stuff while dragging file to canvas
        window.drawActivated = false;
        window.eraseActivated = false;

      // Add some visual fluff to show the user can drop its files
      // if (!event.currentTarget.classList.contains('bg-green-300')) {
      //   event.currentTarget.classList.remove('bg-gray-100');
      //   event.currentTarget.classList.add('bg-green-300');
      // }
    },
    dragleave(event) {
      // Clean up
      // event.currentTarget.classList.add('bg-gray-100');
      // event.currentTarget.classList.remove('bg-green-300');
    },
    drop(event) {
        
      event.preventDefault()
      let dropFiles = Array.from(event.dataTransfer.files)
      // this.$refs.file.files = event.dataTransfer.files;
      
      if(dropFiles && dropFiles.length){
        
        dropFiles.forEach(file => {
          if (file.name.includes(".nii")){
            console.log('??', nifti)
              readNiiFile(file);
          }
        });
        //this.imageLoaded = true;
        this.$store.dispatch('app/imageLoaded', true, { root: true })
      }
       

    

      //this.onChange(); // Trigger the onChange event manually
      // Clean up
      // event.currentTarget.classList.add('bg-gray-100');
      // event.currentTarget.classList.remove('bg-green-300');
    }
    
  }
}
</script>









<style lang="scss">
  @import 'bootstrap-slider/src/sass/bootstrap-slider.scss';
  #viewport{
    padding: 5px;
    border: 1px solid #99BBBB;
    background-color: #151414;
    overflow: hidden;
    cursor: url('/paintCursor.png') 16 16, auto;
  }
  #viewport-frame{
      position: relative;
      margin: auto;
  }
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
      height: calc(100vh - 60px);
      width: calc(100% - 8px)!important;
    // position:absolute;
    // top:55px;
    // bottom:0;
    //height: calc(100vh - 56px)!important; //not necessary with container element
  }
  .hidden-input{
    width:0;
    opacity:0;
    height:0;
    position: absolute;
  }
 
  #bg_canvas, #pr_canvas, #vis_canvas{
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
    top: 80px;
    left: 30px;
    position: absolute;
    z-Index:99;
    color:rgb(255,0,0);
    user-select: none;
    -moz-user-select: none;
    -khtml-user-select: none;
    -webkit-user-select: none;
    -o-user-select: none;
    pointer-events: none;
    text-align: left;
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

     .content{
    font-weight: 200;
  }
  .subtitle{
      text-decoration: underline;
      font-weight: bold;
  }
  .item-title{
    font-size: 16px;
    margin-left: 15px;
    display:none;
  }
   .menu-item-with-text{
      line-height: 37px;
    }
  .collapse-gone{
    display:none;
  }
  .modal-header{
      padding:0;
  }
    .modal-close-btn{
        font-size: 30px;
        font-weight: bold;
        color:white;
        padding: 0px 6px 3px 6px;
        margin:3px;
        line-height:32px; 
    }
    .modal-close-btn:hover{
        color:gray;
    }
  @media (min-width: 576px){
    .dropdown-item-with-text a{
      text-overflow: ellipsis;
      overflow-x: hidden;
      max-width: 110px;
    }
    .menu-item-with-text{
      line-height: 19px;
    }
    .item-title{
      font-size: 13px;
      margin-left: 0;
       display:block;
    }
    .collapse-gone{
      display: block;
    }
  }
</style>
