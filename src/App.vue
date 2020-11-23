<template>
 
    <div id="app">
      
      <vue-confirm-dialog></vue-confirm-dialog>

      <MenuToolBar></MenuToolBar>
    
      <Notification></Notification>

      <div id="app-content">
         
        <router-view/>

      </div>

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
    methods:{}
  }
</script>








<style lang="scss">
 
  #app {
    font-family: Avenir, Helvetica, Arial, sans-serif;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    text-align: center;
    color: #2c3e50;
    min-height: 100vh;
  }
  #app-content{
    width:100%;
    margin:0;
    padding:5px;
  }
</style>
