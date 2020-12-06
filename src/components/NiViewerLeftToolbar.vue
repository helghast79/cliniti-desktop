<template>
    <div>

        <div class="left_toolbar_maximiza_btn">
            <button class="px-1 py-0 btn btn-link maximize-left-panel mini-control-btn" @click="()=>{this.minimize = ''}"><i class="fas fa-brain"></i></button>
        </div>

        <div id="toolbar-left" class="d-flex flex-column toolbar-panel" :class="minimize">
            
            <div style="position: absolute; top:0; right:0; margin:4px;">
                <button class="px-1 py-0 btn btn-link minimize-left-panel mini-control-btn" @click="()=>{this.minimize = 'minimize'}"><i class="fas fa-caret-square-left"></i></button>
            </div>

            <div class="p-2">
                
                <h4 class="toolbar-options-title pt-0 pb-4">AI</h4>

                <div class="input-group mb-0">
                    <select class="custom-select" id="aiModelSelect">
                        <option selected disabled>Choose AI model...</option>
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

        </div>

    </div>
</template>






<script>

 

export default {
  name:'NiViewerLeftToolbar',
  data(){
    return {
        minimize: 'minimize'
    }
  }
}
</script>









<style scoped lang="scss">
    #toolbar-left{
        position: absolute;
        border: 1px solid rgb(155, 207, 249);
        padding: 0px;
        top:55px;
        left:0;
        bottom: 0px;
        height:calc(100vh - 55px);
        z-index: 100;
        background: black;
        overflow: hidden;
        color: rgb(155, 207, 249);
        font-family: Roboto,OpenSans,HelveticaNeue-Light,Helvetica Neue Light,Helvetica Neue,Helvetica,Arial,Lucida Grande,sans-serif;
        transition: width .3s ease;
        height: calc(100vh - 56px)!important;
        width:300px;
    }
    .left_toolbar_maximiza_btn{
        position: fixed;
        top:57px;
        left:0px;
        z-index:99;
    }
    #toolbar-left.minimize{
        width:0!important;
        border: none;
    }
    #toolbar-left .slider{
        margin-left: 5px;
        margin-right: 0px;
    }
    #toolbar-left .slider-selection {
        background: #00aeed;
    }
    #toolbar-left label {
        font-size: 14px;
    }
    #toolbar-left .fa-2x{
        font-size: 1.6em;
    }
</style>
