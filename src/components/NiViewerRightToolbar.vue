<template>
    <b-col  class="right-toolbar-col" :class="{ 'minimize' : isMinimized }">

        <div class="minimized-overlay"></div>

        <div id="toolbar-right" class="toolbar-panel">

             <div style="position: absolute; top:0; left:0; margin:4px;">
                <button class="px-1 py-0 btn btn-link minimize-right-panel mini-control-btn" @click="toggleToolbar">
                   <div v-show="isMinimized">
                        <i class="fas fa-chevron-left"></i>
                    </div>
                    <div v-show="!isMinimized">
                        <i class="fas fa-chevron-right"></i>
                    </div>
                </button>
            </div> 

            <b-tabs no-key-nav content-class="mt-3">
                
                <b-tab :active="firstTabActive" :disabled="!imageLoaded">
                    <template slot="title">
                        <i class="fas fa-layer-group"></i>
                    </template>
                    <b-card-title>Segmentations</b-card-title>

                    <b-card-text>
                        <b-col class="">

                            <div> 
                                <!-- =========== threshold =========== -->
                                <div class="mb-1 form-inline">
                                    <label title="Threshold" class="">Threshold</label> 
                                    <div class="align-items-center btn btn-xxs btn-dark ml-3" id="resetThreshold"><i class="fas fa-redo"></i></div>
                                </div>
                                <div class="form-check d-flex align-items-center justify-content-start p-0" id="threshold-input-container">
                                    <input class="align-items-center pointerCursor big-checkbox inactive" type="checkbox" value="" id="threshChBox" onclick="changeThresh();">
                                    <input id="thr" type="hidden"/>
                                
                                    <input type="text" class="form-control" id="minThrText" value="-10000" oninput="changeThresh()" >
                                    <input type="text" class="form-control" id="maxThrText" value="10000" oninput="changeThresh()">
                                </div>
                                <!-- =========== threshold =========== -->


                                <!-- =========== pointer size =========== -->
                                <div class="mb-0 form-inline">
                                    <label title="Pointer size">Pointer size</label>
                                    <div class="align-items-center btn btn-xxs btn-dark ml-3" id="resetPointerSize"><i class="fas fa-redo"></i></div>
                                </div>
                                <div class="pointer-size-container form-check d-flex align-items-center justify-content-start p-0">
                                    <input id="pointerSizeText" value="10" type="hidden"/>
                                </div>
                                <!-- =========== pointer size =========== -->


                                <!-- =========== Mask opacity =========== -->
                                <div class="mb-0 form-inline">
                                    <label title="Mask opacity">Mask opacity</label>
                                    <div class="align-items-center btn btn-xxs btn-dark ml-3" id="resetMaskOpacity"><i class="fas fa-redo"></i></div>
                                </div>
                                <div class="mask-opacity-container form-check d-flex align-items-center justify-content-start p-0">
                                    <input id="maskOpacityText" value="0.7" type="hidden"/>
                                </div>
                                <!-- =========== Mask opacity =========== -->
                            </div>


                            <b-row id="seg-layers-control-div" class="d-flex h-100"> 
                        
                                <b-col class="segmentation-toolbar-left">
                                    <div title="Add new segmentation mask" data-toggle="tooltip" class="justify-content-center align-items-center btn btn-xxs btn-outline-light" onclick="addSegmentationLayer();" id="">
                                        <i class="fas fa-plus"></i>
                                    </div>
                                </b-col>

                                <b-col class="segmentation-toolbar-right">
                                    <div title="show/hide all masks" data-toggle="tooltip" class="justify-content-center align-items-center btn btn-xxs btn-outline-light" id="" onclick="$(this).children().toggleClass('inactive');hideShowMask()">
                                        <i class="fas fa-eye"></i>
                                        <i class="fas fa-eye-slash inactive"></i>
                                    </div>
                                </b-col>
                            
                            </b-row>

                            <b-row id="seg-layers-div" class="d-flex">
                            </b-row>

                        </b-col>
                    </b-card-text>
                    
                    <b-card-footer class="text-right">
                        <b-button variant="danger" class="py-0" @click="saveSegmentationFile"><i class="fas fa-save"></i></b-button>
                    </b-card-footer>
                </b-tab>

                
                <b-tab :disabled="!imageLoaded">
                    <template slot="title" >
                        <i class="fas fa-brain"></i>
                    </template>
                    <b-card-title>AI</b-card-title>

                    <b-card-text class="">

                        <div class="p-2">
                
                            <div class="input-group mb-0 ai-input-group">
                                <select class="custom-select" id="aiModelSelect">
                                    <option disabled>Choose AI model...</option>
                                    <option disabled>---- General ----</option>
                                    <option selected value="ct_mri_slice2slice">CT/MRI Slice-to-Slice</option>
                                    <option disabled>---- CT Thorax ----</option>
                                    <option value="ct_thorax_covid19">CT Covid19</option>
                                    <option value="ct_thorax_lungs">CT Lungs</option>
                                    <option value="ct_thorax_central_airways">CT Central Airways</option>
                                    <option disabled>---- CT Abdomen ----</option>
                                    <option value="ct_abdomen_liver">CT Liver</option>
                                    <option value="ct_abdomen_liver_2_5d">CT Liver 2.5D</option>
                                    <option value="ct_abdomen_liver_segments_5">CT 5 Liver Segments</option>
                                    <option value="ct_abdomen_liver_metastasis">CT Liver Metastasis</option>
                                    <option value="ct_abdomen_kidney_left">CT Left Kidney</option>
                                    <option value="ct_abdomen_kidney_right">CT Right Kidney</option>
                                    <option value="ct_pancreas_2_5d">CT Pancreas 2.5D</option>
                                    <option value="ct_abdomen_spleen_2_5d">CT Spleen 2.5D</option>
                                    <option disabled>---- CT Head ----</option>
                                    <option value="ct_head_ventricles">CT Head Ventricles</option>
                                    <option value="ct_head_epidural_hematoma">CT Epidural Hematoma</option>
                                    <option disabled>---- MRI Head ----</option>
                                    <option value="mri_head_t1_hippocampus">MRI Head T1 Hippocampus</option>
                                    <option value="mri_head_t2_cerebellum">MRI Head T2 Cerebellum</option>
                                    <option value="mri_head_t2_flair_ms">MRI Head T2 Flair Multiple Sclerosis</option>
                                    <option value="mri_head_t2_pons">MRI Head T2 Pons</option>
                                    <option disabled>---- DeepGrow ----</option>
                                    
                                    <option value="dg_ct_liver_kidneys_spleen">CT Liver/Kidneys/Spleen</option>
                                    <option value="mri_t2_prostate">MRI T2 Prostate</option>
                                    

                                </select>
                                <div class="input-group-append">
                                    <button class="btn btn-outline-secondary m-0" id="aiLoadModel" type="button" onClick="loadModelFromServer($('#aiModelSelect').val(), $('#aiModelSelect option:selected').text())">Load</button>
                                </div>
                            </div>

                            <div class="ai-progress-meter">
                                <div class="ai-progress-meter-value-holder">
                                    <div class="ai-progress-meter-label"></div>
                                    <div class="ai-progress-meter-value"></div>
                                </div> 
                            </div>




                            <div class="ai-basic">
                                 
                                <div class="my-1 form-inline">
                                    <label title="Run Model" class="mt-3 mb-2 w-100 text-center">Run Model</label>

                                    <div class="w-100 form-check d-flex align-items-center justify-content-around p-2">

                                         <b-button variant="primary" class="" @click="predictSliceBelow">
                                            Predict Slice <br><i class="fas fa-arrow-up mr-2"></i> ( <b-badge class="mx-1 px-2" variant="light">x</b-badge> )
                                        </b-button>

                                        <b-button variant="primary" class="" @click="predictSliceAbove">
                                            Predict Slice <br><i class="fas fa-arrow-down mr-2"></i> (<b-badge class="mx-1 px-2" variant="light">c</b-badge>)
                                        </b-button>

                                    </div>

                                    <label class="w-100 mb-2 mt-2"><strong>Instructions:</strong></label>
                                    <label class="w-100 text-left">- Segment one slice</label>
                                    <label class="w-100 text-left">- Click buttons to predict above/below slice. (only for selected layer mask)</label>
                                    <label class="w-100 text-left">- Alternatively, press <b-badge class="mx-1 px-2" variant="light">x</b-badge> and <b-badge class="mx-1 px-2" variant="light">c</b-badge> keys</label>
                                </div>
                                    
                            </div>






                            <div class="ai-standard">
                                <!-- =========== threshold =========== -->
                                <div class="mb-1 form-inline">
                                    <label title="Theshold" class="w-100 text-center">Slice Threshold</label> 
                                    
                                </div>
                                <div class="form-check d-flex align-items-center justify-content-start p-0" id="slice-ai-threshold-input-container">
                                    <input id="sliceThr" type="hidden"/><br>
                                    
                                    <div class="input-group sliceAiThrGroup min-input">
                                        <input type="text" class="form-control" id="minSliceAiThrText" value="0" >
                                        <div class="input-group-append">
                                        <button class="btn btn-outline-secondary append-btn" type="button"><i class="fas fa-crosshairs"></i></button>
                                        </div>
                                    </div>

                                    <div class="input-group sliceAiThrGroup max-input">
                                        <input type="text" class="form-control" id="maxSliceAiThrText" value="100" >
                                        <div class="input-group-append">
                                        <button class="btn btn-outline-secondary append-btn" type="button"><i class="fas fa-crosshairs"></i></button>
                                        </div>
                                    </div>
                                </div>
                                <!-- =========== threshold =========== -->

                                <div class="w-100">
                                    <label title="Run Model" class="w-100 text-center">Run Model</label>
                                    
                                    <div class="row w-100 text-center m-auto">
                                        <div class="col-6 p-0">
                                            <button type="button" class="btn btn-outline-info ai-predict-btn px-3" onclick="startAIpredictOnCurrentSlice()">Current slice</button>
                                        </div>
                                        <div class="col-6 p-0">
                                            <button type="button" class="btn btn-outline-info ai-predict-btn px-3" onclick="startAIpredictOnSliceRange()">Range slices</button>
                                        </div>
                                    </div>
                                    
                                </div>

                            </div>


                            <div class="ai-deep-grow mt-4">
                                <div class="mb-1 form-inline">
                                    <label title="Deepgrow" class="w-100 text-center ai-deep-grow-title">Deepgrow</label>  
                                </div>
                                <label>Instructions:<br>
                                - Turn on the interactive mode<br>
                                - <b>Left click</b> on areas <b>corresponding</b> to the model<br>
                                - <b>Right click</b> on areas <b>not corresponding</b> to the model<br>
                                - Turn off interactive mode to go back to normal<br>
                                </label>

                                <div class="w-100 mt-2">
                                    <div class="row w-100 text-center m-auto">
                                        <div class="col-12 p-0">
                                            <button type="button" id="toggleDeepgrow" class="btn btn-outline-info px-3" onclick="toggleDeepgrow()">Turn On</button>
                                        </div>
                                        
                                    </div>
                                    
                                </div>

                            </div>

                        </div> 

                    </b-card-text>


                    <b-card-footer></b-card-footer>
                </b-tab>


                <b-tab :disabled="!imageLoaded"> 
                    <template slot="title">
                        <i class="fas fa-toolbox"></i>
                    </template>
                    <b-card-title>Tools</b-card-title>

                    <b-card-text class="">
                        <b-col class="tab-content">
                            
                            
                            <div class="w-100 mb-0 mt-2">
                                <label title="rotate" class="w-100 text-center mb-0">Rotate</label>
                            </div>

                            <div class="w-100 form-check d-flex align-items-center justify-content-around p-2">
                                
                                 
                             
                                <b-button variant="primary" @click="rotateCanvasCCW">
                                    <i class="fas fa-undo mr-2"></i> 
                                </b-button>

                                 <b-button variant="primary" @click="rotateCanvasReset">
                                    Reset
                                </b-button>

                                   
                                <b-button variant="primary" @click="rotateCanvasCW">
                                    <i class="fas fa-redo mr-2"></i> 
                                </b-button>

                            </div>



                            <div class="w-100 mb-0 mt-2">
                                <label title="mirror" class="w-100 text-center mb-0">Mirror</label>
                            </div>

                            <div class="w-100 form-check d-flex align-items-center justify-content-around p-2">
                                
                                <b-button variant="primary" @click="mirrorCanvasVertical">
                                    <i class="fas fa-grip-vertical mr-2"></i>Vertically
                                </b-button>
                                   
                                <!-- <b-button variant="primary" @click="mirrorCanvasHorizontal">
                                   <i class="fas fa-grip-horizontal mr-2"></i>Horizontally
                                </b-button> -->

                            </div>

                           
                            
                        </b-col>
                    </b-card-text>
                </b-tab>



              
                <b-tab :disabled="!imageLoaded">
                    <template slot="title" >
                        <i class="fas fa-cog"></i>
                    </template>
                    <b-card-title>Options</b-card-title>

                    <b-card-text class="">
                        <b-col class="tab-content">

                            <div> 
                        

                                <!-- =========== Interpolation =========== -->
                                <div class="mb-1 form-inline">
                                    <div class="form-inline toolbar-toggle-btn" data-toggle-value="false" data-toggle-targetid="interpolChBox">
                                        <span class="on-state d-flex align-items-center">
                                            <i class="fas fa-2x fa-toggle-on"></i>
                                        </span>
                                    </div>
                                    <div class="form-inline toolbar-toggle-btn inactive" data-toggle-value="true" data-toggle-targetid="interpolChBox">
                                        <span class="off-state d-flex align-items-center">
                                            <i class="fas fa-2x fa-toggle-off"></i>
                                        </span>
                                    </div>
                                    <label title="Interpolation" class="ml-3 toolbar-toggle-btn-label">Interpolation</label> 
                                </div>
                                <input class="pointerCursor inactive" type="checkbox" id="interpolChBox" checked="true" onchange="changeInterpolationAct();">
                                <!-- =========== Interpolation =========== -->

                                
                            

                                
                                <!-- =========== fluid pointer =========== -->
                                <div class="mb-1 form-inline">
                                    <div class="form-inline toolbar-toggle-btn" data-toggle-value="false" data-toggle-targetid="fluidPointChBox">
                                        <span class="on-state d-flex align-items-center">
                                            <i class="fas fa-2x fa-toggle-on"></i>
                                        </span>
                                    </div>
                                    <div class="form-inline toolbar-toggle-btn inactive" data-toggle-value="true" data-toggle-targetid="fluidPointChBox">
                                        <span class="off-state d-flex align-items-center">
                                            <i class="fas fa-2x fa-toggle-off"></i>
                                        </span>
                                    </div>
                                    <label title="'Fluid' vs. fixed symmetrical circle/pointer" class="ml-3 toolbar-toggle-btn-label">"Fluid" pointer</label> 
                                </div>
                                <input class="pointerCursor inactive" type="checkbox" id="fluidPointChBox" checked="true" onchange="changeFluidPointerAct();">
                                <!-- =========== fluid pointer =========== -->
                            

                            

                                
                                <!-- =========== show voxel value =========== -->
                                <div class="mb-1 form-inline">
                                    <div class="form-inline toolbar-toggle-btn inactive" data-toggle-value="false" data-toggle-targetid="pixelValChBox">
                                        <span class="on-state d-flex align-items-center">
                                            <i class="fas fa-2x fa-toggle-on"></i>
                                        </span>
                                    </div>
                                    <div class="form-inline toolbar-toggle-btn" data-toggle-value="true" data-toggle-targetid="pixelValChBox">
                                        <span class="off-state d-flex align-items-center">
                                            <i class="fas fa-2x fa-toggle-off"></i>
                                        </span>
                                    </div>
                                    <label title="Display voxel value of raw data and of maskvalue" class="ml-3 toolbar-toggle-btn-label">Show voxel value</label> 
                                </div>
                                <input class="pointerCursor inactive" type="checkbox" id="pixelValChBox" onchange="changePixValAct();">
                                <!-- =========== show voxel value =========== -->

                                
                                


                                <!-- =========== total mask volume =========== -->
                                <div class="mb-1 form-inline">
                                    <div class="form-inline toolbar-toggle-btn inactive" data-toggle-value="false" data-toggle-targetid="segVolumeChBox">
                                        <span class="on-state d-flex align-items-center">
                                            <i class="fas fa-2x fa-toggle-on"></i>
                                        </span>
                                    </div>
                                    <div class="form-inline toolbar-toggle-btn" data-toggle-value="true" data-toggle-targetid="segVolumeChBox">
                                        <span class="off-state d-flex align-items-center">
                                            <i class="fas fa-2x fa-toggle-off"></i>
                                        </span>
                                    </div>
                                    <label title="Display total segmentation volume" class="ml-3 toolbar-toggle-btn-label">Show total mask volume</label> 
                                </div>
                                <input class="pointerCursor inactive" type="checkbox" id="segVolumeChBox" onchange="changeSegVolumeShow();">
                                <!-- =========== total mask volume =========== -->


                               

                                <!-- =========== windowWidth =========== -->
                                <!-- <b-form-slider :min="0" :max="2000"  :value.sync="windowWidth" @slide="setNewWindowWidth" :tooltip-position="'bottom'"></b-form-slider> -->
                                <!-- =========== windowWidth =========== -->

                                <!-- =========== windowLevel =========== -->
                                <!-- <b-form-slider :min="-500" :max="500"  :value.sync="windowLevel" @slide="setNewWindowLevel" :tooltip-position="'bottom'"></b-form-slider> -->
                                <!-- =========== windowLevel =========== -->


                            </div> 

                        </b-col>
                       
                    </b-card-text>
                    <b-card-footer>footer</b-card-footer>
                </b-tab>


                <b-tab>
                     <template slot="title" >
                        <i class="fas fa-question"></i>
                    </template>
                

                    <b-card-text class="help-panel">
                    
                        <b>Main:</b><br>
                        <b-badge variant="light">Left mouse button</b-badge> Segment<br>
                        <b-badge variant="light">Right mouse button</b-badge> Erase<br>
                        <!-- <b-badge variant="light">Mouse wheel press or Right arrow</b-badge> Windowing<br> -->
                        <b-badge variant="light">Mouse wheel scroll</b-badge> <b-badge variant="light"><i class="fas fa-arrow-up"></i></b-badge> <b-badge variant="light"><i class="fas fa-arrow-down"></i></b-badge>Change slices<br>
                        <b-badge variant="light">w</b-badge> <b-badge variant="light">s</b-badge> Change pointer size<br>
                        <b-badge variant="light">Delete</b-badge> Delete segmentation of current slice<br><br>
                        
                        <b>Data view:</b><br>
                        <b-badge variant="light">1</b-badge> CT mediastinum window<br>
                        <b-badge variant="light">2</b-badge> CT brain window<br>
                        <b-badge variant="light">3</b-badge> CT lungs window<br>
                        <b-badge variant="light">4</b-badge> CT soft tissue window<br>
                        <b-badge variant="light">5</b-badge> CT bone window<br>
                        <b-badge variant="light">6</b-badge> Adjust windowing to current slice <br>
                        <b-badge variant="light">7</b-badge> Adjust windowing to pointer <br>
                        <b-badge variant="light">Ctrl + left mouse button</b-badge> Pan<br>
                        <b-badge variant="light">Ctrl + right mouse button</b-badge> Zoom<br>
                        <b-badge variant="light">Ctrl + mouse scroll</b-badge> Zoom<br>
                        <b-badge variant="light">Ctrl + r</b-badge> Reset zoom and pan<br>
                        <b-badge variant="light">r</b-badge> Reset zoom, pan and windowing<br>
                        <b-badge variant="light">a</b-badge> <b-badge variant="light">d</b-badge> Change mask opacity<br>
                        <b-badge variant="light">f</b-badge> Mask opacity on/off<br><br>

                        <b>Thresholding:</b><br>
                        <b-badge variant="light">t</b-badge> Thresholding on/off<br>
                        <b-badge variant="light">T</b-badge> Max and min values within pointer become max and min threshold values<br>
                        <b-badge variant="light">-</b-badge> Pointer average becomes the minimum thresholding value<br>
                        <b-badge variant="light">+</b-badge> Pointer average becomes the maximum thresholding value<br><br>
+
                        <b>Automated segmentation (with Deep Learning):</b><br>
                        The following might fail or be very slow on a computer without an ok/good GPU<br>
                        <b-badge variant="light">g</b-badge> DeepGrow mode on/off (interactive segmentation, a DG model must be loaded) <br>
                        <b-badge variant="light">p</b-badge> Predict current slice using loaded 2d model <br>
                        <b-badge variant="light">P</b-badge> Predict all slices with 2d model (will take some time)<br>
                        <b-badge variant="light">c</b-badge> Predict slice below <br>
                        <b-badge variant="light">x</b-badge> Predict slice above <br>
                        <br>
                        <br>

                        <b>Acknowledgements</b><br>
                        Dr. Thomas Sakinis and <br>Dr. Håvard Bjørke Jenssen <br>from <b> MedSeg.ai</b>


                    </b-card-text>
                </b-tab>

            </b-tabs>


        
        </div>

    </b-col>
</template>






<script>

const {remote} = require('electron'),
dialog = remote.dialog,
WIN = remote.getCurrentWindow(),
fs = require('fs');

export default {
  name:'NiViewerRightToolbar',
  props:{
      isMinimized: Boolean,
      toggleRightToolbar: Function,
      imageLoaded: Boolean
  },
  data(){
      return {
       firstTabActive: false
        //windowWidth: window.windowWidth || 100,
        //windowLevel: window.windowLevel || 100

      }
  },
  methods:{
      mirrorCanvasVertical(){
           mirrorCSS()
      },
    //   mirrorCanvasHorizontal(){
     //not done yet      
    //   },
      rotateCanvasCCW(){
            window.rotationCSS-= 90
            if (window.rotationCSS===-90){
                window.rotationCSS = 270
            }
            window.changeCSSTransform()
            window.fitToScreen()
            window.centerImageAndFitToAvailableSpace()
      },
      rotateCanvasReset(){
        window.rotationCSS = 0
        window.changeCSSTransform()
        window.fitToScreen()
        window.centerImageAndFitToAvailableSpace()
      },
      rotateCanvasCW(){
        window.rotationCSS+= 90
        if (window.rotationCSS===360){
            window.rotationCSS = 0
        }
        window.changeCSSTransform()
        window.fitToScreen()
        window.centerImageAndFitToAvailableSpace()
      },
      predictSliceAbove(){
          window.predictSliceAbove()
      },
      predictSliceBelow(){
          window.predictSliceBelow()
      },
      toggleToolbar(){
          this.toggleRightToolbar()
      },
      async saveSegmentationFile(){
            //set default file path for a new segmentation file to be saved in same location as source
            let defaultPath = `${thectx.filePath}${thectx.fileName}_segmentation.nii`
            //if segmentation file was opened add the same name so it can be overwriten
            if(thectx.fileIsSeg){
                defaultPath = `${thectx.filePath}${thectx.fileFullName}`
            }

            for (var p=0; p<window.thectx.segData.length; p++) {
                window.thectx.maskData[p] = window.thectx.segData[p];
            }
            window.thectx.maskImage = window.thectx.maskData.buffer;

            const data = [
                new Uint8Array(window.temp_nii_header,0,window.temp_nii_header.length),
                new Uint8Array(window.thectx.maskImage,0,window.thectx.maskImage.length)
            ];

            const file = new Blob(data);

            //show native save dialog
            let {canceled, filePath} = await dialog.showSaveDialog(WIN,{title: 'Save segmentation', defaultPath: defaultPath }) 
            
            if( !canceled && filePath !== "" ){
                
                var reader = new FileReader()

                reader.onload = function(){
                    var buffer = new Buffer.from(reader.result)
                    
                    fs.writeFile(filePath, buffer, {}, (err, res) => {
                        if(err){
                            console.error(err)
                            return
                        }
                        console.log('nifti saved')
                    })
                }

                reader.readAsArrayBuffer(file)
            
            }

            return;
            
            // for (var p=0; p<window.thectx.segData.length; p++) {
            //     window.thectx.maskData[p] = window.thectx.segData[p];
            // }
            // window.thectx.maskImage = window.thectx.maskData.buffer;

            // const data = [
            //     new Uint8Array(window.temp_nii_header,0,window.temp_nii_header.length),
            //     new Uint8Array(window.thectx.maskImage,0,window.thectx.maskImage.length)
            // ];

            // const file = new Blob(data);

            // const element = document.createElement("a");
            // element.href = URL.createObjectURL(file);
            // element.download = "Segmentation.nii";
            // element.click();


        }
    //  setNewWindowWidth(windowWidth){
    //     window.windowWidth = windowWidth
    //     window.intensDiv = windowWidth/255;
    //     window.intensBaseline = this.windowLevel-(windowWidth/2);
    //     drawCanvas(window.thectx);
    //  },
    //  setNewWindowLevel(windowLevel){
    //      window.windowLevel = windowLevel
    //     window.intensDiv = this.windowWidth/255;
    //     window.intensBaseline = windowLevel-(this.windowWidth/2);
    //     drawCanvas(window.thectx);
    //  }

  },
  watch:{
      imageLoaded(newValue, oldValue){
          if(newValue === true){
              this.firstTabActive = true
          }
          
      }
  }
}
</script>









<style lang="scss">
    .text-left{
        justify-content: start!important;
    }
    .small-text{
        font-size: 12px;
    }
    .help-panel{
        height: calc(100vh - 115px);
        padding: 0 10px;
        text-align: left;
        overflow-y: auto;
        font-size: 13px;
    }
    .ai-input-group{
        height: 30px;
    }
    .ai-input-group #aiModelSelect{
        padding: 0 10px;
        height: 30px;
    }
    .ai-input-group .input-group-append{
        height: 30px;
    }
    .ai-input-group .input-group-append button{
        padding: 0 10px;
    }
    .minimized-overlay{
        display:none;
        position:absolute;
        top:35px;
        bottom:0;
        right:0;
        width:30px;
        background-color: black;
        z-index: 99999;
    }
    .right-toolbar-col.minimize .minimized-overlay{
        display:block;
    }
    #toolbar-right .nav-tabs{
        padding-left: 45px;
    }
    .right-toolbar-col{
        width:300px;
        max-width:300px;
    }
   .right-toolbar-col.minimize{
       max-width: 0px;
       width: 0px;
   }
   .toggle-toolbar{
       width:40px;
   }
    #toolbar-right{
        position:absolute;
        padding: 0px;
        top:0;
        bottom:0px;
        right:0;
        height:calc(100vh - 55px);
        z-index: 100;
        background: black;
        overflow: hidden;
        color: rgb(155, 207, 249);
        font-family: Roboto,OpenSans,HelveticaNeue-Light,Helvetica Neue Light,Helvetica Neue,Helvetica,Arial,Lucida Grande,sans-serif;
        
        width:100%;
    }
    
     #toolbar-right .tab-content{
         height: calc(100vh - 220px);
     }
    .right_toolbar_maximiza_btn{
        position: fixed;
        top:57px;
        right:18px;
        z-index:99;
    }
    #toolbar-right .slider{
        margin-left: 15px;
        margin-right: 15px;
    }
   
    #toolbar-right .slider-track-high, #toolbar-right .slider-track-low {
        background: #343a40;
    }
    #toolbar-right .slider-disabled .slider-track-high, #toolbar-right .slider-disabled .slider-track-low {
        background: #242424;
    }
   
    #toolbar-right .slider-disabled .slider-selection{
        background: #5e5e5e;
    }
    #toolbar-right .slider-selection{
        background: #00aeed;
    }
    #toolbar-right .pointer-size-container .slider-selection, #toolbar-right .mask-opacity-container .slider-selection{
        background: #343a40;
    }
    #toolbar-left .slider{
        margin-left: 5px;
        margin-right: 0px;
    }
    #toolbar-left .slider-selection {
        background: #00aeed;
    }
    #toolbar-right label{
        font-size: 14px;
    }
    #toolbar-right .fa-2x{
        font-size: 1.6em;
    }
</style>
