<template>
 
    <md-app class="app">
      
      <md-app-toolbar class="md-primary" md-elevation="2">
          <MenuToolBar></MenuToolBar>
      </md-app-toolbar>


      <md-app-drawer :md-active.sync="menuVisible">
        <md-toolbar class="md-transparent" md-elevation="0">Clinity Menu</md-toolbar>

        <md-list>
        
            <md-list-item>
                <md-icon>account_tree</md-icon>
                <span class="md-list-item-text">Server</span>
            </md-list-item>

            <md-list-item>
                <md-icon>home</md-icon>
                <span class="md-list-item-text">Local</span>
            </md-list-item>

        </md-list>

      </md-app-drawer>


      <md-app-content>
         
        <router-view/>

        <Notification></Notification>
      
      </md-app-content>





    </md-app>
 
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
  computed: {
   
      // auth () {
      //     return this.$store.state.authentication
      // }
  },
  components: {
    MenuToolBar,
    Notification
  },
  methods:{
    // closeNotification(){
    //   showNotification = false;
    // }
  }
}
</script>

<style>
  .app {
    font-family: Avenir, Helvetica, Arial, sans-serif;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    text-align: center;
    color: #2c3e50;
    min-height: 100vh;
}
</style>
