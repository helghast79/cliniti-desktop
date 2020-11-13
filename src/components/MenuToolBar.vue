<template>
 
    <div class="md-toolbar-row">

        <div class="md-toolbar-section-start">
            <md-button :to="'/home'">
                Clinity
            </md-button>
           
        </div>
        
        <div class="md-toolbar-section-end">
           
           
            
          

            <md-menu md-size="medium" md-align-trigger>
               <md-button md-menu-trigger><md-icon>home</md-icon></md-button>

                <md-menu-content>
                    <h3 class="menu-item-header">Local Storage</h3>
                    <md-menu-item>Open</md-menu-item>
                    <md-menu-item>Default Folder</md-menu-item>
                </md-menu-content>
            </md-menu>
               

            <!-- user is not logged in -->
            <md-menu v-if="!user" md-size="medium" md-align-trigger>
            
               <md-button md-menu-trigger><md-icon>account_circle</md-icon></md-button>

                <md-menu-content>
                    <h3 class="menu-item-header">User</h3>
                    <md-menu-item :to="'/login'">Login</md-menu-item>
                    <md-menu-item :to="'/register'">Register</md-menu-item>
                    <md-menu-item :to="'/forgot'">Forgot</md-menu-item>
                </md-menu-content>
            </md-menu>
            <!-- or if user is logged -->
            <md-menu v-else md-size="medium" md-align-trigger>
            
               <md-button md-menu-trigger><md-icon>face</md-icon></md-button>

                <md-menu-content>
                    <h3 class="menu-item-header">{{user.profile.name}}</h3>
                    <md-menu-item @click.prevent="logout">Logout</md-menu-item>
                </md-menu-content>
            </md-menu>
               

        </div>

            

            
    </div>
       
</template>



<script>
//import VueJwtDecode from "vue-jwt-decode"

export default {
  name: 'MenuToolBar',
  methods: {
    logout(){
      this.$store.dispatch('authentication/logout');
    }
  },
  computed: {
    // ...mapState({
    //   user: state => state.authentication.user
    // })
    user() {
        console.log(this.$store)
        //authentication.user is obj with {user:{}, token:'xxxx'} token is not relevant here
        if(this.$store.state.authentication.user){
            console.log(this.$store.state.authentication.user)
          return this.$store.state.authentication.user
        }else{
          return null
        }
        
    }
  }
}
</script>



<style scoped>
   .menu-item-header{
       width: 100%;
       text-align: center;
       padding:5px;
       margin:0;
       border-bottom: 2px solid #555555;
   }
   
   
    .md-menu-item:hover {
       background: #555;
     
        cursor: pointer
    }

</style>