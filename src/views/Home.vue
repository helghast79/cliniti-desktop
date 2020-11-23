<template>
  
  <div class="home">
    



  <div id="upperLeftInfoBar">
  </div>






  <!-- left toolbar panel -->
  <div id="toolbar-left" class="d-flex flex-column toolbar-panel minimize">
      
      <div style="position: absolute; top:0; right:0; margin:4px;">
          <button class="px-1 py-0 btn btn-link minimize-left-panel mini-control-btn"><i class="fas fa-caret-square-left"></i></button>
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
                  <option disabled>---- DeepGrow ----</option>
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
        











<!-- left toolbar maximize btn -->
<div style="position: fixed; top:57px; left:5px; z-index:99;">
    <button class="px-1 py-0 btn btn-link maximize-left-panel mini-control-btn"><i class="fas fa-brain"></i></button>
</div>








<div id="wrapper">
   
    <canvas id = "UnseenCanvasThr" width="512" height="512"></canvas>
    <canvas id = "UnseenCanvas" width="512" height="512"></canvas>
    <canvas id = "UnseenCanvasMask" width="512" height="512"></canvas>
    <canvas id = "UnseenCanvasVis" width="512" height="512"></canvas>
    <canvas id = "bg_canvas" width="512" height="512"></canvas>
    <canvas id = "pr_canvas" width="512" height="512"></canvas>
    <canvas id = "vis_canvas" width="512" height="512"></canvas>
    
    <input type="range" class="toolbar-slider" id="myRange">

</div>








<!-- right toolbar panel -->
     
<div id="allText" class="d-flex flex-column toolbar-panel">

    <div style="position: absolute; top:0; left:0; margin:4px;">
        <button class="px-1 py-0 btn btn-link minimize-right-panel mini-control-btn"><i class="fas fa-caret-square-right"></i></button>
    </div>

    <div class="px-2 pt-1 pb-2">
        
        <h4 class="toolbar-options-title pt-1 pb-4">Options</h4>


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


        <br>


        <!-- =========== threshold =========== -->
        <div class="mb-1 form-inline">
            <label title="Theshold" class="">Theshold</label> 
            <div class="align-items-center btn btn-xs btn-dark ml-3" id="resetThreshold"><i class="fas fa-redo"></i></div>
        </div>
        <div class="form-check d-flex align-items-center justify-content-start p-0" id="threshold-input-container">
            <input class="align-items-center pointerCursor big-checkbox inactive" type="checkbox" value="" id="threshChBox" onclick="changeThresh();">
            <input id="thr" type="hidden"/><br>
            <input type="text" class="form-control" id="minThrText" value="-10000" oninput="changeThresh()" >
            <input type="text" class="form-control" id="maxThrText" value="10000" oninput="changeThresh()">
        </div>
        <!-- =========== threshold =========== -->


        <br>


        <!-- =========== pointer size =========== -->
        <label title="Pointer size">Pointer size</label>
        <div class="align-items-center btn btn-xs btn-dark ml-3" id="resetPointerSize"><i class="fas fa-redo"></i></div>
        <div class="pointer-size-container form-check d-flex align-items-center justify-content-start p-0">
            <input id="pointerSizeText" value="10" type="hidden"/>
        </div>
        <!-- =========== pointer size =========== -->


        <br>


        <!-- =========== Mask opacity =========== -->
        <label title="Mask opacity">Mask opacity</label>
        <div class="align-items-center btn btn-xs btn-dark ml-3" id="resetMaskOpacity"><i class="fas fa-redo"></i></div>
        <div class="mask-opacity-container form-check d-flex align-items-center justify-content-start p-0">
            <input id="maskOpacityText" value="0.7" type="hidden"/>
        </div>
        <!-- =========== Mask opacity =========== -->


   </div> 



   <div id="seg-layers-div" class="flex-grow-1 py-1">
        <h4 class="toolbar-segs-title py-1">Segmentations</h4>

        <div class="segmentation-toolbar-left">
            <div title="Add new segmentation mask" data-toggle="tooltip" class="justify-content-center align-items-center btn btn-xxs btn-outline-light" onclick="addSegmentationLayer();" id="">
                <i class="fas fa-plus"></i>
            </div>
        </div>

        <div class="segmentation-toolbar-right">
            <div title="show/hide all masks" data-toggle="tooltip" class="justify-content-center align-items-center btn btn-xxs btn-outline-light" id="" onclick="$(this).children().toggleClass('inactive');hideShowMask()">
                <i class="fas fa-eye"></i>
                <i class="fas fa-eye-slash inactive"></i>
            </div>
        </div>
       
   </div> 

    
</div>
       










<!-- right toolbar maximize btn -->
<div style="position: fixed; top:57px; right:22px; z-index:99;">
    <button class="px-1 py-0 btn btn-link maximize-right-panel mini-control-btn"><i class="fas fa-cogs"></i></button>
</div>








<!-- =================== segmentation layer template  =================== -->
<div id="templateSegLayer" style="display:none">
    <div id="div$$" class="d-flex align-items-center seg-layers" data-seg-number="$$">
        <div id="divSibling$$" class="d-flex align-items-center none mask-value-div">
            <div id="checkbox$$" class="mask-value" title="Mask value">
                $$
            </div>
            <div class="seg-color">
               <input type="color" id="colorpicker$$" class="color-picker">  
            </div>

            <div class="segmentation-labels d-flex flex-row justify-content-around align-items-center">
                <div class="d-inline-flex align-items-center btn btn-xxs btn-link seg-select-type"><i class="fas fa-edit"></i></div>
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










<!-- =================== modal to confirm saving segmentation =================== -->
<!-- template for the jquery confirm to save the image -->
<div id="saveSegmentationModal" style="display:none;">
  <form action="" class="formName">
    <div class="form-group">
    <label>Title</label>
    <input type="text" placeholder="" value="$$" class="saveSegmentationInputName form-control" required />
    </div>
  </form>
</div>








<!-- =================== modal to select layer mask type =================== -->
<div class="modal fade" id="segmentationTypes" tabindex="-1" role="dialog" aria-labelledby="segmentationTypesLabel" aria-hidden="true">
    <div class="modal-dialog modal-xl w-100" role="document">
      <div class="modal-content seg-types-modal-content">
        <div class="modal-header">
          <h5 class="modal-title" id="segmentationTypesLabel">Segmentation Mask Standard Types</h5>
          <div class="btn-close" data-dismiss="modal" aria-label="Close">
            <span aria-hidden="true">&times;</span>
          </div>
        </div>
        <div class="modal-body">
           
            <div class="row type-row">
                
                <div class="flex-column col-3 h-100">
                    <div class="align-items-center" style="line-height: 40px;">
                        <label lass="col-form-label" style="margin-bottom: 0;">Type</label>
                    </div>
                    <div class="type-column">
                        <ul class="list-group">
                            <!-- <% segCodes.forEach( type => { %>
                            <li class="list-group-item list-type" data-value="<%= type.code %>"><%= type.name %></li> 
                            <% }) %> -->
                        </ul>
                    </div>
                </div>

                <div class="flex-column col-6 h-100">

                    <div class="input-group input-group-sm mb-3 mt-1">
                        <div class="my-auto mr-3 h-100 align-items-center" style="margin-bottom: 15px;">
                            <label lass="col-form-label" style="margin-bottom: 0;">Sub Type</label>
                        </div>
                        <div class="input-group-prepend">
                          <span class="input-group-text"><i class="fas fa-search"></i></span>
                        </div>
                        <input type="text" class="form-control" placeholder="search" id="segmentationTypesSearch">
                    </div>
                     
                    <div class="type-column"> 
                        <ul class="list-group ">
                            <!-- <% segCodes.forEach( type => { %>
                                <% if( type.types){ %>
                                    <% type.types.forEach( subtype => { %>
                                        <li class="list-group-item list-subtype" data-type="<%= type.code %>" data-value="<%= subtype.code %>"><%= subtype.name %></li>
                                    <% }) %>
                                <% } %>
                            <% }) %> -->
                        </ul>
                    </div>
                </div>

                <div class="flex-column col-3 h-100">
                    <div class="align-items-center" style="line-height: 40px;">
                        <label lass="col-form-label" style="margin-bottom: 0;">Modifiers</label>
                    </div>
                    
                    <div class="type-column">
                        <ul class="list-group">
                            <!-- only 3 modifiers exists for the moment -->
                            <li class="list-group-item list-modifier disabled" data-value="24028007">Right</li>
                            <li class="list-group-item list-modifier disabled" data-value="7771000">Left</li>
                            <li class="list-group-item list-modifier disabled" data-value="51440002">Right and left</li>
                        
                           
                        </ul>
                    </div>
                </div>


            </div>
          
        </div>
        <div class="modal-footer">
            <div class="seg-footer">
                <label>Segmentation:</label>
                <span class="badge badge-primary seg-footer-type mr-2 py-1 px-3"></span>
                <span class="badge badge-success seg-footer-subtype mr-2 py-1 px-3"></span>
                <span class="badge badge-danger seg-footer-modifier mr-2 py-1 px-3"></span>
            </div>

          <button type="button" class="btn btn-secondary" data-dismiss="modal">Close</button>
          <button type="button" class="btn btn-primary" id="segmentation-select-button">Select</button>

          <input type="hidden" id="segmentation-selected-mask-value">
        </div>
      </div>
    </div>
  </div>










<!-- ============================ modal controls ============================ -->
<div id="controlsModal" class="modal">
    <div class="modal-content">
        <span class="close">&times;</span>
        
        <br>
        <b>Main:</b><br>
        Left mouse button: Segment<br>
        Right mouse button: Erase<br>
        Mouse wheel press or Right arrow: Windowing<br>
        Mouse wheel scroll or Up/Down arrows: Change slices<br>
        w/s: Change pointer size<br>
        Delete: Delete segmentation of current slice<br><br>
        
        <b>Data view:</b><br>
        1: CT mediastinum window<br>
        2: CT brain window<br>
        3: CT lungs window<br>
        4: CT soft tissue window<br>
        5: CT bone window<br>
        6: Adjust windowing to current slice <br>
        7: Adjust windowing to pointer <br>
        Ctrl + left mouse button: Pan<br>
        Ctrl + right mouse button: Zoom<br>
        Ctrl + mouse scroll: Zoom<br>
        Ctrl + r: Reset zoom and pan<br>
        r: Reset zoom, pan and windowing<br>
        a/d: Change mask opacity<br>
        f: Mask opacity on/off<br><br>

        <b>Thresholding:</b><br>
        t: Thresholding on/off<br>
        T: Max and min values within pointer become max and min threshold values<br>
        -: Pointer average becomes the minimum thresholding value<br>
        +: Pointer average becomes the maximum thresholding value<br><br>

        <b>Automated segmentation (with Deep Learning):</b><br>
        The following might fail or be very slow on a computer without an ok/good GPU<br>
        g: DeepGrow mode on/off (interactive segmentation, a DG model must be loaded) <br>
        p: Predict current slice using loaded 2d model <br>
        P: Predict all slices with 2d model (will take some time)<br>
        c: Predict slice below <br>
        x: Predict slice above <br>
        <br>

        Some more keybindings are described <a href="http://medicalsegmentation.com/member-zone/">here</a>.<br>
        A video tutorial is available on <a href="https://youtu.be/Bw_oxp0fV88">YouTube</a>. 
        <br>
        Read more about MedSeg at <a href="http://medseg.ai">medseg.ai</a>


    </div>

</div>










<!-- ============================ modal ai models ============================ -->
<div id="modelsModal" class="modal">
    <div class="modal-content">


        <span class="close">&times;</span>
        <br><br>
        <b>Main 2d model:</b><br>
        
        <div id="selectedModelText"> Select main model to load and wait for this text to update. </div>
       
        <br>
        <button class="modalButton" onclick="selectCovid19Model()">Load CT Thorax: Covid-19 (multilabel) model (120+ Mb)</button>
        <br>
        <button class="modalButton" onclick="selectCTLungsModel()">Load CT Thorax: Lungs model (35 Mb)</button>
        <br>
        <button class="modalButton" onclick="selectCTBronchiModel()">Load CT Thorax: Central airways model (120+ Mb)</button>
        <br>
        <button class="modalButton" onclick="selectCTLiverModel()">Load CT Abdomen: Liver model (120+ Mb)</button>
        <br>
        <button class="modalButton" onclick="selectCTLiverMetsModel()">Load CT Abdomen: Liver metastasis model (120+ Mb)</button>
        <br>
        <button class="modalButton" onclick="selectCTVentriclesModel()">Load CT Head: Ventricles model (120+ Mb)</button>
        <br>
        <button class="modalButton" onclick="selectCTBrainHematomaModel()">Load CT Head: Epidural hematoma model (120+ Mb)</button>
        <br><br>
        <button class="modalButton" onclick="selectCTSlToSlModel()">Load CT + MRI: general slice-to-slice model (120+ Mb). </button> Use with buttons c and x.
        <br><br>
        <button class="modalButton" onclick="selectPonsModel()">Load MRI Head: T2 Pons model (120+ Mb)</button>
        <br>
        <button class="modalButton" onclick="selectCerebellarModel()">Load MRI Head: T2 Cerebellar model (120+ Mb)</button>
        
        <br><br><br>
        <b>Interactive model:</b><br>
        <div id="selectedDGModelText"> No DeepGrow model is activated, select to load. </div>
        <br>
        <button class="modalButton" onclick="selectDeepGrow()">Load DeepGrow CT liver/kidneys/spleen model (35 Mb)</button>
        <br>
        <button class="modalButton" onclick="selectDGCTThorax()">Load DeepGrow CT lungs/trachea/heart/esophagus model (35 Mb)</button>
        <br>
        <button class="modalButton" onclick="selectDGCTPancreas()">Load DeepGrow CT pancreas model (35 Mb)</button>
        <br>
        <br>
        <button class="modalButton" onclick="selectDGMRIAbdOrg()">Load DeepGrow MRI (T2 and T1) liver/kidneys/spleen model (35 Mb)</button>
        <br>
        <button class="modalButton" onclick="selectDGProstateModel()">Load DeepGrow MRI prostate model (35 Mb)</button>
        <br><br><br>
        DeepGrow v2. Ensemble of two models with changeable pointer size.<br>
        <button class="modalButton" onclick="selectDGV2LymphNodes()">Load DeepGrow v2 CT abdominal lymph node model(s) (65 Mb)</button>  
        <br>
        <button class="modalButton" onclick="selectDGV2CTLiverTumorModel()">Load DeepGrow v2 CT liver tumor model(s) (65 Mb)</button>  
        <br>
        v2 is beta. 
        While holding left mouse button pressed, use "w" and "s" to change guide pointer size               
        
        <br><br>
          
        
        <br><br>

    </div>
</div>















<!-- ============================ modal convert to mesh .stl ============================ -->
<div class="modal fade" id="convertToMeshModal" tabindex="-1" role="dialog">
   

    <div class="modal-dialog modal-xl modal-dialog-centered" role="document">
      <div class="pl-4 modal-content">
        
        <div class="seg-to-mesh-progress" id="seg-to-mesh-progress-overlay"></div>
        <div class="seg-to-mesh-progress" id="seg-to-mesh-progress-text">
          <h3 class="ml-3">Processing ...</h3>
          <h3><i class="fas fa-cog fa-spin"></i></h3>
        </div>


        <div class="modal-header">
          <h5 class="modal-title">Segmentation to Mesh convertion</h5>
          <div class="close" data-dismiss="modal" aria-label="Close">
            <span aria-hidden="true">&times;</span>
          </div>
        </div>

        <div class="row modal-body" style="min-height: 400px;">
            
            <div class="col-4">
                
                <div class="input-group mt-3 mb-4">
                    <div class="input-group mb-3">
                       
                        <label class="form-label w-100" for="meshExportFormat">labelmaps</label>
                       
                        <div class="w-100 ml-4" id="labelmapsToConvert">
                            
                        </div>
                    </div>
                </div>

            </div>
            
            <div id="preview-wrapper" class="col-8">


            </div>

        </div>

        <div class="modal-footer">
            <button type="button" class="btn btn-info" onClick="showPreview()">Preview </button>
            <button type="button" class="btn btn-primary" onClick="renderMesh()">Render</button>
            <button type="button" class="btn btn-success" onClick="startConversionToStl()">Export .Stl</button>
            <button type="button" class="btn btn-secondary" data-dismiss="modal">Close</button>
        </div>
      </div>
    </div>
  </div>
    

  </div>

</template>









<script>

  //import * as daikon from './legacy/daikon-min.js'
  //import * as IL from './legacy/imageLoad.js'

  //import $ from 'jquery'
  import * as notification from 'tauri/api/notification'
  import * as dialog from 'tauri/api/dialog'
  import * as fs from 'tauri/api/fs'



  const defaultFolder = '/Users/helghast/Pictures/Medical Samples/Dr. Celso/TARDE__FCA__CASO_10__'
  const defaultNiftiFile = '/Users/helghast/Pictures/Medical Samples/niftis/sample_1.nii.gz'


  //for dev mainly
  //window.$ = $
  //window.IL = IL
  window.defaultFolder = defaultFolder
  window.defaultNiftiFile = defaultNiftiFile
  //tauri api available as __TAURI__ in window
    

  export default {
    name: 'Home',
    props:{
      
    },
    components: {
    
    },
    async mounted(){
        //this.notify('notifications are enabled')
     
        //console.log('ready---: ', document.readyState )
     

        //open dialog and allow selecting a folder, f returns full path to that folder
        //dialog.open({directory: true, multiple: false}).then( f =>{ console.log(f)})
        
        //const listFiles = await fs.readDir(defaultFolder)
        
   
        //this.loadLocalNifti(defaultNiftiFile)


        //const firstInage = listFiles[0].path
        //let file = await fs.readBinaryFile(firstInage)

     
    },
    methods:{
        //maybe this can be turned into a service available everywhere
        // notify(message){
        //     notification.isPermissionGranted().then( granted=>{
        //         if(granted){
        //             notification.sendNotification(message)
        //         }
        //     })
        // },
        // async loadLocalNifti(path){
        //    const fileBuffer =  await fs.readDir(defaultFolder)
        //    //IL.handleFileStream(fileBuffer)
        // }

    }
  }

</script>





<style scoped lang="scss">
 
 
</style>
