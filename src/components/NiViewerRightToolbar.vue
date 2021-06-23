<template>
    <b-col  class="right-toolbar-col" :class="{ 'minimize' : !rightPanelOpened }">


        <div id="toolbar-right" class="toolbar-panel">

            


            <div class="segmentation-tab" v-show="rightPanelTab === 'seg'">
                
                <b-card-title>Segmentations</b-card-title>

                <b-card-text>
                    <b-col class="">

                        <div> 
                            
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
                            


                            
                            <div class="mb-0 form-inline">
                                <label title="Pointer size">Pointer size</label>
                                <div class="align-items-center btn btn-xxs btn-dark ml-3" id="resetPointerSize"><i class="fas fa-redo"></i></div>
                            </div>
                            <div class="pointer-size-container form-check d-flex align-items-center justify-content-start p-0">
                                <input id="pointerSizeText" value="10" type="hidden"/>
                            </div>
                            


                            
                            <div class="mb-0 form-inline">
                                <label title="Mask opacity">Mask opacity</label>
                                <div class="align-items-center btn btn-xxs btn-dark ml-3" id="resetMaskOpacity"><i class="fas fa-redo"></i></div>
                            </div>
                            <div class="mask-opacity-container form-check d-flex align-items-center justify-content-start p-0">
                                <input id="maskOpacityText" value="0.7" type="hidden"/>
                            </div>
                            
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



                <!-- <b-card-footer class="text-right">
                    <b-button variant="danger" class="py-0" @click="saveSegmentationFile"><i class="fas fa-save"></i></b-button>
                </b-card-footer> -->
            
            </div>
        







            <div class="ai-tab" v-show="rightPanelTab === 'ai'">
            
                <b-card-title>AI</b-card-title>

                <b-card-text class="">

                    <div class="p-2">
            
                        <div class="input-group mb-0 ai-input-group">
                            <select class="custom-select" id="aiModelSelect">
                                <option disabled>Choose AI model...</option>
                                <option disabled>---- General ----</option>
                                <option selected value="ct_mri_slice2slice">CT/MRI Slice-to-Slice</option>
                                <!-- <option disabled>---- CT Thorax ----</option>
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
                                <option value="ct_abdomen_spleen_2_5d">CT Spleen 2.5D</option>-->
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
                                <option disabled>---- Breast ----</option>
                                <option value="mri_breast_unet">MRI Breast Unet</option>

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


                        <div class="ai-breast-unet mt-4">
                            <div class="mb-1 form-inline">
                                <label title="Breast U-net" class="w-100 text-center ai-deep-grow-title">Breast U-net</label>  
                            </div>
                            <label>Instructions:<br>
                            - Model runs accross all slices<br>
                            - click start and wait while it processes the image<br>
                            </label>

                            <div class="w-100 mt-2">
                                <div class="row w-100 text-center m-auto">
                                    <div class="col-12 p-0">
                                        <button type="button" class="btn btn-outline-info px-3" onclick="startAIpredictBreastUnet()">Run Model</button>
                                    </div>
                                    
                                </div>
                                
                            </div>

                        </div>





                    </div> 

                </b-card-text>


                <b-card-footer></b-card-footer>
            
            </div>


    
        
        </div>

    </b-col>
</template>






<script>

export default {
  name:'NiViewerRightToolbar',
  computed:{
    rightPanelOpened(){
        return this.$store.state.app.rightPanelOpened;
    },
    rightPanelTab() {
        return this.$store.state.app.rightPanelTab;
    }
  },
  methods:{
      predictSliceAbove(){
          window.predictSliceAbove()
      },
      predictSliceBelow(){
          window.predictSliceBelow()
      },
    //   async saveSegmentationFile(){
    //         //set default file path for a new segmentation file to be saved in same location as source
    //         let defaultPath = `${thectx.filePath}${thectx.fileName}_segmentation.nii`
    //         //if segmentation file was opened add the same name so it can be overwriten
    //         if(thectx.fileIsSeg){
    //             defaultPath = `${thectx.filePath}${thectx.fileFullName}`
    //         }

    //         for (var p=0; p<window.thectx.segData.length; p++) {
    //             window.thectx.maskData[p] = window.thectx.segData[p];
    //         }
    //         window.thectx.maskImage = window.thectx.maskData.buffer;

    //         const data = [
    //             new Uint8Array(window.temp_nii_header,0,window.temp_nii_header.length),
    //             new Uint8Array(window.thectx.maskImage,0,window.thectx.maskImage.length)
    //         ];

    //         const file = new Blob(data);

    //         //show native save dialog
    //         let {canceled, filePath} = await dialog.showSaveDialog(WIN,{title: 'Save segmentation', defaultPath: defaultPath }) 
            
    //         if( !canceled && filePath !== "" ){
                
    //             var reader = new FileReader()

    //             reader.onload = function(){
    //                 var buffer = new Buffer.from(reader.result)
                    
    //                 fs.writeFile(filePath, buffer, {}, (err, res) => {
    //                     if(err){
    //                         console.error(err)
    //                         return
    //                     }
    //                     console.log('nifti saved')
    //                 })
    //             }

    //             reader.readAsArrayBuffer(file)
            
    //         }

    //         return;
            
           

    //         // const file = new Blob(data);

    //         // const element = document.createElement("a");
    //         // element.href = URL.createObjectURL(file);
    //         // element.download = "Segmentation.nii";
    //         // element.click();


    //     }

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
       padding:0;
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


    #seg-panel{
        position: absolute;
        top:100px;
        width:500px;
        height:400px;
    }
</style>
