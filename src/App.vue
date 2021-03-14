<template>
 
    <div id="app">
      
      <resize-observer @notify="handleResize" />

      <vue-confirm-dialog></vue-confirm-dialog>
      
      <Notification></Notification>
      
      <MenuToolBar></MenuToolBar>

      <b-container ref="appContainer" fluid class="app-body p-0 m-0">
        
        <section :style="leftSectionStyle">
          <ImageBrowser></ImageBrowser>
        </section>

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
  
  
  //console.log(localStorage.getItem('user'))
  export default {
    name: 'App',
    data: () => ({
      menuVisible: false
    }),
    computed: {
      leftSectionWidth(){
        //const windowWidth = remote.getCurrentWindow().getBounds().width
        return 300
      },
      leftSectionStyle() {
          return {
            width: `${this.leftSectionWidth}px`
          }
      },
      rightSectionStyle(){
        
        return {
          width: `calc(100% - ${this.leftSectionWidth + 2}px)`
        }
      }
    },
    components: {
      MenuToolBar,
      Notification,
      ImageBrowser
    },
    methods:{
      handleResize({width, height}){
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
    height: calc(100vh - 65px);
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
</style>
