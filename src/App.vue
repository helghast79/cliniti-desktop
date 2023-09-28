<template>
 
    <div id="app">
      
      <!-- <resize-observer @notify="handleResize" /> -->

      <vue-confirm-dialog></vue-confirm-dialog>
      
      <Notification></Notification>
      
      <MenuToolBar></MenuToolBar>

      <b-container ref="appContainer" fluid class="app-body p-0 m-0">
        
        <!-- <section :style="leftSectionStyle">
          <vue-draggable-resizable :active="true" :min-width="150" :w="leftSectionWidth" :resizable="true" :draggable="false" @resizing="onResize" :parent="false" :handles="['mr']">
            
            <template v-slot:mr >
             <div class="handle-bar" :style="sectionDividerLeftPos"></div>
            </template>

            
            
            <ImageBrowser></ImageBrowser>
          </vue-draggable-resizable>

          
        </section> -->

        <section :style="rightSectionStyle">
         
          <router-view/>
        </section>

      </b-container>

    </div>
 
</template>





<script>
  // import sideMenu from '@/components/sideMenu.vue'
  import MenuToolBar from '@/components/MenuToolBar.vue'
  import Notification from '@/components/Notification.vue'
  import ImageBrowser from '@/components/ImageBrowser.vue'

  import { remote } from "electron";
  import VueDraggableResizable from 'vue-draggable-resizable'
  
  //console.log(localStorage.getItem('user'))
  export default {
    name: 'App',
    data: () => ({
      menuVisible: false,
      leftSectionWidth: 300
    }),
    computed: {
      // leftSectionWidth(){
      //   //const windowWidth = remote.getCurrentWindow().getBounds().width
      //   return 300
      // },
      sectionDividerLeftPos(){
          return {
            left: `${this.leftSectionWidth}px`
          }
      },
      leftSectionStyle() {
          return {
            width: `${this.leftSectionWidth}px`
          }
      },
      rightSectionStyle(){
        
        return {
          width: '100%'//`calc(100% - ${this.leftSectionWidth + 2}px)`
        }
      }
    },
    components: {
      MenuToolBar,
      Notification,
      ImageBrowser,
      'vue-draggable-resizable': VueDraggableResizable
    },
    methods:{
      onResize: function (x, y, width, height) {
        //console.log(width, height)
        this.leftSectionWidth = width
      },
      handleResize({width, height}){
        console.log(width, height)
        this.$store.dispatch('app/windowResize', {width, height}, { root: true })
      }
    }
  }
</script>








<style lang="scss">
 html, body{
    // overflow-y : hidden;
    // //height:100vh;
    // ::-webkit-scrollbar { width: 0px; }
    // width: 100%;
     overflow: hidden !important;
 }
  #app {
    font-family: Avenir, Helvetica, Arial, sans-serif;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    text-align: center;
    color: white;
    background-color: #333;
    height: 100vh;//calc(100vh - 15px);
    // position: absolute;
    // top: 0;
    // bottom:0;
  }
  .app-body{
    width:100%;
    height: calc(100% - 55px);
  }
  section:first-child { 
      height: 100%;
      border-right: 2px solid black;
      background-color: rgb(78, 78, 78);
  }
  section {
      height: 100%;
      float: left;
  }
  .section-divider{
    height: 100%;
    width:3px;
    position: absolute;
    top:55px;
    cursor:col-resize;
  }
  .handle.handle-mr{
    display: block!important;
  }
  .handle.handle-mr > .handle-bar{
    position: absolute;
    display: block;
    top: calc( ((100% + 3px) / 2) - 25px);
    z-index: 999999;
    background-color: #949494;
    width: 3px;
    height: 50px;
    box-shadow: 3px 0px 9px 1px #151515;
    cursor: col-resize;
    border-top-right-radius: 20px;
    border-bottom-right-radius: 20px;
    transition: width 0.1s linear;
  }
  .handle.handle-mr > .handle-bar:hover{
    width: 5px;
    background-color: #bbb;
  }
  section > .resizable{
    width: unset!important;
    height: unset!important;
  }
</style>
