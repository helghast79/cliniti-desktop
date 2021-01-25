<template>

  <b-nav-item-dropdown :disabled="!imageLoaded" right class="p-0 mr-0 ml-2 no-caret-drop menu-item-with-text">
    <template v-slot:button-content>
      <em>
        <i class="fas fa-toolbox"></i>
       <br class="collapse-gone">
      </em>
      <span class="item-title">Tools</span>
    </template>
   
    <b-dropdown-item  @click.native.capture.stop="rotateCanvasCW">
            <div class="mb-1">
                <div  class="form-inline">
                    <span class="on-state d-flex align-items-center">
                        <div><i class="fas fa-redo"></i></div>
                        <label title="Rotate 90º right" class="ml-3">Rotate CW</label>
                    </span>
                </div>
            </div>
      </b-dropdown-item>

       <b-dropdown-item  @click.native.capture.stop="rotateCanvasCCW">
            <div class="mb-1">
                <div  class="form-inline">
                    <span class="on-state d-flex align-items-center">
                        <div><i class="fas fa-undo"></i></div>
                        <label title="Rotate 90º left" class="ml-3">Rotate CCW</label>
                    </span>
                </div>
            </div>
      </b-dropdown-item>
   
    <div role="separator" class="dropdown-divider"></div>


    <b-dropdown-item  @click.native.capture.stop="mirrorCanvasVertical">
          <div class="mb-1">
              <div  class="form-inline">
                  <span class="on-state d-flex align-items-center">
                      <div><i class="fas fa-grip-vertical mr-2"></i></div>
                      <label title="Mirror vertically" class="ml-3">Mirror Vertically</label>
                  </span>
              </div>
          </div>
    </b-dropdown-item>
    <b-dropdown-item  @click.native.capture.stop="mirrorCanvasHorizontal">
          <div class="mb-1">
              <div  class="form-inline">
                  <span class="on-state d-flex align-items-center">
                      <div><i class="fas fa-grip-horizontal mr-2"></i></div>
                      <label title="Mirror Horizontally" class="ml-3">Mirror Horizontally</label>
                  </span>
              </div>
          </div>
    </b-dropdown-item>
    
    <div role="separator" class="dropdown-divider"></div>

    <b-dropdown-item @click.native.capture.stop="canvasReset">
            <div class="mb-1">
                <div  class="form-inline">
                    <span class="on-state d-flex align-items-center">
                        <div><i class="fas fa-circle-notch"></i></div>
                        <label title="Reset" class="ml-3">Reset</label>
                    </span>
                </div>
            </div>
      </b-dropdown-item>

      
     
   
  </b-nav-item-dropdown>

           
       
</template>



<script>
  

  export default {
    name: 'NavDropdownTools',
    methods: {
      rotateCanvasCCW(){
            window.rotationCSS-= 90
            if (window.rotationCSS===-90){
                window.rotationCSS = 270
            }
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
      mirrorCanvasVertical(){
        if (window.rotationCSS===90 || window.rotationCSS===270){
          window.mirrorCSSHorizontal()
        }else{
          window.mirrorCSS()
        }
      },
      mirrorCanvasHorizontal(){
        if (window.rotationCSS===90 || window.rotationCSS===270){
          window.mirrorCSS()
        }else{
          window.mirrorCSSHorizontal()
        }
      },
      canvasReset(){
        window.rotationCSS = 0
        window.mirrorActivated = false;
        window.mirrorHorizontalActivated = false;
        changeCSSTransform()
        window.fitToScreen()
        requestAnimationFrame(simpleDraw)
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

  @media (min-width: 576px){
    .dropdown-item-with-text a{
      text-overflow: ellipsis;
      overflow-x: hidden;
      max-width: 110px;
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