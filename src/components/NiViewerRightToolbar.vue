<template>
    <div>

        <!-- <div class="right_toolbar_maximiza_btn">
            <button class="px-1 py-0 btn btn-link maximize-right-panel mini-control-btn" @click="()=>{this.minimize = ''}"><i class="fas fa-cogs"></i></button>
        </div> -->

        <div id="toolbar-right" class="d-flex flex-column toolbar-panel" :class="minimize">

            <!-- <div style="position: absolute; top:0; left:0; margin:4px;">
                <button class="px-1 py-0 btn btn-link minimize-right-panel mini-control-btn" @click="()=>{this.minimize = 'minimize'}"><i class="fas fa-caret-square-right"></i></button>
            </div> -->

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


                <!-- =========== windowWidth =========== -->
                <!-- <b-form-slider :min="0" :max="2000"  :value.sync="windowWidth" @slide="setNewWindowWidth" :tooltip-position="'bottom'"></b-form-slider> -->
                <!-- =========== windowWidth =========== -->

                <!-- =========== windowLevel =========== -->
                <!-- <b-form-slider :min="-500" :max="500"  :value.sync="windowLevel" @slide="setNewWindowLevel" :tooltip-position="'bottom'"></b-form-slider> -->
                <!-- =========== windowLevel =========== -->


                <!-- =========== threshold =========== -->
                <div class="mb-1 form-inline">
                    <label title="Theshold" class="">Theshold</label> 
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

    </div>
</template>






<script>

 

export default {
  name:'NiViewerRightToolbar',
  data(){
      return {
        minimize: '',
        //windowWidth: window.windowWidth || 100,
        //windowLevel: window.windowLevel || 100

      }
  },
  methods:{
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

  }
}
</script>









<style scoped lang="scss">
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
        transition: width .3s ease;
        width:100%;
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
    #toolbar-right.minimize{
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
    #toolbar-right label{
        font-size: 14px;
    }
    #toolbar-right .fa-2x{
        font-size: 1.6em;
    }
</style>
