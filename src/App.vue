<template>
 
    <div id="app">
      
      <resize-observer @notify="handleResize" />

      <vue-confirm-dialog></vue-confirm-dialog>

      <MenuToolBar></MenuToolBar>
    
      <Notification></Notification>

      <router-view/>

    </div>
 
</template>






<script>
  // import sideMenu from '@/components/sideMenu.vue'
  import MenuToolBar from '@/components/MenuToolBar.vue'
  import Notification from '@/components/Notification.vue'
  
  //console.log(localStorage.getItem('user'))
  export default {
    name: 'App',
    data: () => ({
      menuVisible: false
    }),
    components: {
      MenuToolBar,
      Notification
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
  #app-content{
    // width:100%;
    // height:100vh;
    // padding: 60px 5px 5px 5px;
    // top:0;
    // bottom:0;
  }
</style>
