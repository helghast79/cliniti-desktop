<template>
 
    <b-navbar toggleable="sm" type="dark" variant="dark" class="top-menu-bar">
        
        <b-navbar-brand :to="'/'"><b-img thumbnail class="fch-logo" :src="logoSource" alt="Fch"></b-img>Clinity</b-navbar-brand>
       
        <b-navbar-toggle target="nav-collapse"></b-navbar-toggle>
        
        <b-collapse id="nav-collapse" is-nav>


          <b-navbar-nav class="ml-auto px-2">
              
            <b-dropdown-item variant="light" @click="resetApp">Restart</b-dropdown-item>
             <b-dropdown-item variant="light" @click="closeApp"><i class="fas fa-power-off"></i></b-dropdown-item>
            <!-- <div v-if="!$auth.loading"> -->
            
              <!-- <b-nav-item right v-if="!$auth.isAuthenticated" @click="login" class="px-2">Login</b-nav-item> -->
              
              <!-- <b-nav-item-dropdown right v-if="profile" class="px-2">
                    
                  <template v-slot:button-content>
                      <em>
                      <b-icon icon="person-fill"></b-icon>
                      </em>
                  </template>

                  <b-dropdown-item :to="'/profile'">Profile</b-dropdown-item>
                  <div role="separator" class="dropdown-divider"></div>
                  <b-dropdown-item @click.prevent="logout">Logout</b-dropdown-item>
              
              </b-nav-item-dropdown> -->
              
            <!-- </div> -->
          
          </b-navbar-nav>



            <!-- Right aligned nav items -->
            <!-- <b-navbar-nav class="ml-auto px-2">
                



                <b-nav-item :to="'/local'" right v-if="user" class="px-2"><i class="fas fa-x-ray"></i></b-nav-item>

                 
                <b-nav-item :to="'/niftiViewer'" right class="px-2"><i class="fas fa-server"></i></b-nav-item>


                
                <b-nav-item-dropdown right v-if="user" class="px-2">
                    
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


               
                <b-nav-item :to="'/login'" v-else class="px-2">Login</b-nav-item>
                
            </b-navbar-nav> -->

        </b-collapse>
            
    </b-navbar>
       
</template>



<script>
//import VueJwtDecode from "vue-jwt-decode"
// import { authService } from '@/services'
   const { remote } = window.require('electron')
//   const axios = require('axios')

export default {
  name: 'MenuToolBar',
  async created() {
  //  let accessToken = remote.getGlobal('accessToken')
  //  let profile = remote.getGlobal('profile')
  // console.log(profile)

  },
  methods: {
    resetApp(){
      this.$confirm({
            message: `Are you sure you want to restart?`,
            button: {
                no: 'Cancel',
                yes: 'Continue'
            },
            callback: confirm => {
              if( confirm ) {
                remote.getCurrentWindow().reload();
              }
            }
      })
    },
    closeApp(){
      this.$confirm({
            message: `Are you sure you want to close app?`,
            button: {
                no: 'Cancel',
                yes: 'Continue'
            },
            callback: confirm => {
              if( confirm ) {
                 window.close()
              }
            }
      })
    }
    // logout(){
    //   this.$store.dispatch('authentication/logout');
    // }

    // login() {
    //   this.$auth.loginWithRedirect();
    // },
    // // Log the user out
    // logout() {
    //   this.$auth.logout({
    //     returnTo: window.location.origin
    //   });
    // }
    // async logout () {
    //   console.log('logout')
    //         await authService.logout()
    //         remote.getCurrentWindow().close()
    //       },
  },
  computed: {
    logoSource(){ return require('../assets/fch-logo.png') }
    // profile(){ return remote.getGlobal('profile') },
    // accessToken(){ return remote.getGlobal('accessToken') }

    // ...mapState({
    //   user: state => state.authentication.user
    // })
    // user() {
       
    //     //authentication.user is obj with {user:{}, token:'xxxx'} token is not relevant here
    //     if(this.$store.state.authentication.user){
    //         console.log(this.$store.state.authentication.user)
    //       return this.$store.state.authentication.user
    //     }else{
    //       return null
    //     }
        
    // }
  }
}
</script>



<style scoped lang="scss">
    .fch-logo{
      width: 34px;
      padding: 2px;
      margin: 0;
      border-radius: 12px;
      margin-right: 10px;
    }
    .top-menu-bar{
        z-index: 1000;
       // position: absolute;
        width:100%;
        //top:0;
    }

</style>