<template>
 
    <b-navbar toggleable="sm" type="dark" variant="dark" class="top-menu-bar">
        
        <b-navbar-brand :to="'/'"><b-img thumbnail class="fch-logo" :src="logoSource" alt="Fch"></b-img>Clinity</b-navbar-brand>
       
        <b-navbar-toggle target="nav-collapse"></b-navbar-toggle>
        
        <b-collapse id="nav-collapse" is-nav>


          <b-navbar-nav class="ml-auto px-2">
              
            <b-dropdown-item variant="light" @click="resetApp">Restart</b-dropdown-item>
            
            <b-dropdown-item variant="light" @click="closeApp"><i class="fas fa-power-off"></i></b-dropdown-item>
           
            <b-avatar :to="'/profile'" variant="primary" :text="initials" :src="profile.picture"></b-avatar>
              
          </b-navbar-nav>

        </b-collapse>
            
    </b-navbar>
       
</template>



<script>
  const { remote, ipcRenderer } = window.require('electron')


export default {
  name: 'MenuToolBar',
  created() {
   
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
    },
    

  },
  computed: {
    logoSource(){ return require('../assets/fch-logo.png') },
    profile: {
       get(){
          return remote.getGlobal('userProfile').get()
        },
        set(newProfile){
          // not needed since logout calls main logoutUser function from 
          // ipcRenderer but it would be done like this
          return remote.getGlobal('userProfile').set(newProfile)
        } 
    },
    initials(){
      const firstName = this.profile.given_name
      const LastName = this.profile.family_name
      let firstInitial = firstName.substring(0, 1)
      let lastInitial = LastName.substring(0, 1)
      if(firstInitial){
        firstInitial = firstInitial.toUpperCase()
      }
      if(lastInitial){
        lastInitial = lastInitial.toUpperCase()
      }
      return `${firstInitial}${lastInitial}`
    }
   
  }
}
</script>



<style lang="scss">
  .profile-picture{
    width: 35px;
    height: 35px;
    border-radius: 24px;
    border: 2px solid gray;
  }
  .fch-logo{
    width: 34px;
    padding: 2px;
    margin: 0;
    border-radius: 12px;
    margin-right: 10px;
  }
  .top-menu-bar{
    z-index: 1000;
    width:100%;
  }
  .b-avatar {
    width: 32px;
    height: 32px;
  }
  .b-avatar-text{
    line-height: 32px;
  }
  .b-avatar-img img{
    height: 32px;
    width: 32px;
    border-radius: 20px;
  }
</style>