<template>
 
    <div>   
        <b-nav-item class="p-0 mr-0 ml-2 menu-item-with-text" v-b-modal.help-modal>
            <i class="fas fa-question"></i>
            <br class="collapse-gone">
            <span class="item-title">Help</span>
        </b-nav-item>

        <b-modal
        id="help-modal"
        title="Help"
        scrollable
        centered
        hide-backdrop
        :header-bg-variant="'dark'"
        :header-text-variant="'light'"
        :body-bg-variant="'dark'"
        :body-text-variant="'light'"
        :footer-bg-variant="'dark'"
        :footer-text-variant="'light'"
        :hide-footer="true"
        size="xl"
        >
        <template #modal-header="{ close }">
            <h5 class="title">Help</h5>
            <b-button size="sm" class="modal-close-btn" text-decoration-none variant="outline-dark" @click="close()">
                &times;
            </b-button>
        </template>
        
        
        <div class="content">
        
            <b class="subtitle">Main:</b><br>
            <b-badge variant="light">Left mouse button</b-badge> Segment<br>
            <b-badge variant="light">Right mouse button</b-badge> Erase<br>
            <!-- <b-badge variant="light">Mouse wheel press or Right arrow</b-badge> Windowing<br> -->
            <b-badge variant="light">Mouse wheel scroll</b-badge> <b-badge variant="light"><i class="fas fa-arrow-up"></i></b-badge> <b-badge variant="light"><i class="fas fa-arrow-down"></i></b-badge> Change slices<br>
            <b-badge variant="light">w</b-badge> <b-badge variant="light">s</b-badge> Change pointer size<br>
            <b-badge variant="light">Delete</b-badge> Delete segmentation of current slice<br><br>
            
            <b class="subtitle">Data view:</b><br>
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

            <b class="subtitle">Thresholding:</b><br>
            <b-badge variant="light">t</b-badge> Thresholding on/off<br>
            <b-badge variant="light">T</b-badge> Max and min values within pointer become max and min threshold values<br>
            <b-badge variant="light">-</b-badge> Pointer average becomes the minimum thresholding value<br>
            <b-badge variant="light">+</b-badge> Pointer average becomes the maximum thresholding value<br><br>
            
            <b class="subtitle">Automated segmentation (with Deep Learning):</b><br>
            The following might fail or be very slow on a computer without an ok/good GPU<br>
            <b-badge variant="light">g</b-badge> DeepGrow mode on/off (interactive segmentation, a DG model must be loaded) <br>
            <b-badge variant="light">p</b-badge> Predict current slice using loaded 2d model <br>
            <b-badge variant="light">P</b-badge> Predict all slices with 2d model (will take some time)<br>
            <b-badge variant="light">c</b-badge> Predict slice below <br>
            <b-badge variant="light">x</b-badge> Predict slice above <br>
            <br>
            <br>

            <b class="subtitle">Acknowledgements</b><br>
            Dr. Thomas Sakinis and <br>Dr. Håvard Bjørke Jenssen <br>from <b> MedSeg.ai</b>


        </div>



        </b-modal>
    </div>       
       
</template>



<script>
  

export default {
  name: 'NavDropdownHelp',
  components:{
    
  },
  created() {
   
  },
  methods: {
   openHelpModal(){
       console.log('help')
   }
  },
  computed: {
    
  }
}
</script>



<style scoped lang="scss">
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
    }
    .collapse-gone{
      display: block;
    }

  }


</style>