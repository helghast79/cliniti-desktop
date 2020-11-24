<template>
 
    <b-navbar toggleable="sm" type="dark" variant="dark">
        
        <b-navbar-brand :to="'/'">Clinity</b-navbar-brand>
       
        <b-navbar-toggle target="nav-collapse"></b-navbar-toggle>
        
        <b-collapse id="nav-collapse" is-nav>

            <!-- Right aligned nav items -->
            <b-navbar-nav class="ml-auto px-2">
                



                <b-nav-item :to="'/viewer'" right class="px-2"><i class="fas fa-x-ray"></i></b-nav-item>

                 
                <b-nav-item right v-if="user" class="px-2"><i class="fas fa-server"></i></b-nav-item>


                <!-- user is logged in -->
                <b-nav-item-dropdown right v-if="user" class="px-2">
                    <!-- Using 'button-content' slot -->
                    <template v-slot:button-content>
                        <em>
                        <b-icon icon="person-fill"></b-icon>
                        </em>
                    </template>

                    <b-dropdown-item disabled>{{user.profile.name}}</b-dropdown-item>
                    <div role="separator" class="dropdown-divider"></div>
                    <b-dropdown-item :to="'/profile'">Profile</b-dropdown-item>
                    <div role="separator" class="dropdown-divider"></div>
                    <b-dropdown-item @click.prevent="logout">Sign Out</b-dropdown-item>
                
                </b-nav-item-dropdown>


                <!-- user is logged out -->
                <b-nav-item :to="'/login'" v-if="!user && !['Login', 'Register', 'Forgot', 'Reset'].includes($route.name) " class="px-2">Login</b-nav-item>
                
            </b-navbar-nav>

        </b-collapse>
            
    </b-navbar>
       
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



<style scoped lang="scss">
    nav.navbar{
        z-index: 100;
       // position: absolute;
        width:100%;
        //top:0;
    }

</style>