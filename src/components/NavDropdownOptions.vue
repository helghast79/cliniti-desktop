<template>
 

  <b-nav-item-dropdown :disabled="!imageLoaded" right class="p-0 mr-0 ml-2 no-caret-drop menu-item-with-text">
    <template v-slot:button-content>
      <em>
        <i class="fas fa-cog"></i>
       <br class="collapse-gone">
      </em>
      <span class="item-title">Options</span>
    </template>
    

    <b-dropdown-item  @click.native.capture.stop="interpolateOnOff">
     
           <div class="mb-1">
              <div  class="form-inline toolbar-toggle-btn" data-toggle-value="false" data-toggle-targetid="interpolChBox">
                  <span class="on-state d-flex align-items-center">
                      <div v-show="interpolation"><i class="fas fa-toggle-on"></i></div>
                      <div v-show="!interpolation"><i class="fas fa-toggle-off"></i></div>
                      <label title="Smooth vs pixelated contours" class="ml-3 toolbar-toggle-btn-label">Interpolation</label>
                  </span>
                  
              </div>
          </div>
          <input class="pointerCursor inactive" type="checkbox" id="interpolChBox" v-model="interpolation" @change="interpolateOnOff">
    
    </b-dropdown-item>
    




    <b-dropdown-item  @click.native.capture.stop="fluidOnOff">
     
           <div class="mb-1">
              <div  class="form-inline toolbar-toggle-btn" data-toggle-value="false" data-toggle-targetid="fluidPointChBox">
                  <span class="on-state d-flex align-items-center">
                      <div v-show="fluid"><i class="fas fa-toggle-on"></i></div>
                      <div v-show="!fluid"><i class="fas fa-toggle-off"></i></div>
                      <label title="'Fluid' vs. fixed symmetrical circle/pointer" class="ml-3 toolbar-toggle-btn-label">Fluid Pointer</label>
                  </span>
                  
              </div>
          </div>
          <input class="pointerCursor inactive" type="checkbox" id="fluidPointChBox" v-model="fluid" @change="fluidOnOff">
    
    </b-dropdown-item>



    <b-dropdown-item @click.native.capture.stop="voxelValueOnOff">
     
           <div class="mb-1">
              <div  class="form-inline toolbar-toggle-btn" data-toggle-value="false" data-toggle-targetid="pixelValChBox">
                  <span class="on-state d-flex align-items-center">
                      <div v-show="voxelValue"><i class="fas fa-toggle-on"></i></div>
                      <div v-show="!voxelValue"><i class="fas fa-toggle-off"></i></div>
                      <label title="Display voxel value of raw data and of maskvalue" class="ml-3 toolbar-toggle-btn-label">Show voxel value</label>
                  </span>
                 
              </div>
          </div>
          <input class="pointerCursor inactive" type="checkbox" id="pixelValChBox" v-model="voxelValue" @change="voxelValueOnOff">
    
    </b-dropdown-item>



    <b-dropdown-item @click.native.capture.stop="totalMaskVolOnOff">
     
           <div class="mb-1">
              <div  class="form-inline toolbar-toggle-btn" data-toggle-value="false" data-toggle-targetid="segVolumeChBox">
                  <span class="on-state d-flex align-items-center">
                      <div v-show="totalMaskVol"><i class="fas fa-toggle-on"></i></div>
                      <div v-show="!totalMaskVol"><i class="fas fa-toggle-off"></i></div>
                      <label title="Display total segmentation volume" class="ml-3 toolbar-toggle-btn-label">Show total mask volume</label>
                  </span>
                 
              </div>
          </div>
          <input class="pointerCursor inactive" type="checkbox" id="segVolumeChBox" v-model="totalMaskVol">
    
    </b-dropdown-item>



  </b-nav-item-dropdown>

           
       
</template>



<script>
  
  export default {
    name: 'NavDropdownOptions',
    data(){
      return {
        interpolation: true,
        fluid: true,
        voxelValue: false,
        totalMaskVol: false,
      }
    },
    methods: {
      interpolateOnOff(){
        this.interpolation = !this.interpolation
        window.changeInterpolationAct(this.interpolation)
      },
      fluidOnOff(){
        this.fluid = !this.fluid
        window.changeFluidPointerAct(this.fluid)
      },
      voxelValueOnOff(){
        this.voxelValue = !this.voxelValue
        window.changePixValAct(this.voxelValue)
      },
      totalMaskVolOnOff(){
        this.totalMaskVol = !this.totalMaskVol
        window.changeSegVolumeShow(this.totalMaskVol)
      }
    },
    computed: {
      imageLoaded() {
          return this.$store.state.app.imageLoaded;
      }
    }
  }
</script>







<style scoped lang="scss">
  .item-title{
    font-size: 16px;
    margin-left: 15px;
  }
  .collapse-gone{
    display:none;
  }
  .dropdown-item .toolbar-toggle-btn{
    display:inline-block;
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
    }
    .collapse-gone{
      display: block;
    }
  }
</style>