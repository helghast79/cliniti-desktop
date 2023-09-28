<template>
 
    <b-navbar :toggleable="false" type="dark" variant="dark" class="top-menu-bar">
       
        <b-navbar-brand @click="resetApp" style="cursor:pointer;">
          <b-img thumbnail class="cliniti-logo" :src="fchLogoSource" alt="Fch"></b-img>
          <b-img thumbnail class="cliniti-logo" :src="clinitiLogoSource" alt="CLI"></b-img>
          <span class="logo-title">Cliniti</span>
        </b-navbar-brand>


        <b-navbar-toggle target="nav-collapse"></b-navbar-toggle>
        
        <b-collapse id="nav-collapse" is-nav>


          <b-navbar-nav class="ml-auto">
              <!-- <NavDropdownViewer :currentRouteName="currentRouteName"></NavDropdownViewer> -->
              


              <template v-if="currentRouteName === 'Home'">

              </template>




              <template v-else-if="currentRouteName === 'DicomViewer'">
                <NavDropdownDicomFile></NavDropdownDicomFile>
              </template>



              <template v-else-if="currentRouteName === 'NiftiViewer'">
                <NavDropdownNiftiFile></NavDropdownNiftiFile>
                <NavDropdownSegmentation></NavDropdownSegmentation>
                <NavDropdownAI></NavDropdownAI>
                <NavDropdownTools></NavDropdownTools>
                <NavDropdownOptions></NavDropdownOptions>
                <NavDropdownHelp></NavDropdownHelp>
              </template>
          







            <b-nav-item-dropdown right class="p-0 mr-0 ml-2 no-caret-drop">
             <template v-slot:button-content>
                <em>
                  <!-- <b-avatar v-if="profile" variant="primary" :text="initials" :src="profile.picture"></b-avatar> -->
                  <i class="fas fa-power-off"></i>
                </em>
              </template>
              <!-- <b-dropdown-item v-b-modal.ProfileModal>Profile</b-dropdown-item>
              <div role="separator" class="dropdown-divider"></div> -->
              <b-dropdown-item @click="resetApp">Restart</b-dropdown-item>
              <b-dropdown-item @click="closeApp">Exit</b-dropdown-item>
            </b-nav-item-dropdown>

           
          </b-navbar-nav>

        </b-collapse>

        <!-- <ProfileModal></ProfileModal> -->
            
    </b-navbar>
       
</template>



<script>
  import NavDropdownViewer from '@/components/NavDropdownViewer.vue'
  import NavDropdownDicomFile from '@/components/NavDropdownDicomFile.vue'
  import NavDropdownNiftiFile from '@/components/NavDropdownNiftiFile.vue'
  import NavDropdownSegmentation from '@/components/NavDropdownSegmentation.vue'
  import NavDropdownAI from '@/components/NavDropdownAI.vue'
  import NavDropdownTools from '@/components/NavDropdownTools.vue'
  import NavDropdownOptions from '@/components/NavDropdownOptions.vue'
  import NavDropdownHelp from '@/components/NavDropdownHelp.vue'
  
  // import ProfileModal from '@/components/ProfileModal.vue'
  
  

  const { remote, ipcRenderer } = window.require('electron')


export default {
  name: 'MenuToolBar',
  components:{
    NavDropdownViewer,
    NavDropdownDicomFile,
    NavDropdownNiftiFile,
    NavDropdownSegmentation,
    NavDropdownAI,
    NavDropdownTools,
    NavDropdownOptions,
    NavDropdownHelp,
    // ProfileModal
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
    currentRouteName() {
        return this.$route.name;
    },
    fchLogoSource(){ return require('../assets/fch-logo2.png') },
    clinitiLogoSource(){ return require('../assets/cliniti-logo.png') },
    // profile: {
    //    get(){
    //       return remote.getGlobal('userProfile').get() || null
    //     },
    //     set(newProfile){
    //       // not needed since logout calls main logoutUser function from 
    //       // ipcRenderer but it would be done like this
    //       return remote.getGlobal('userProfile').set(newProfile)
    //     } 
    // },
    // initials(){
    //   const firstName = this.profile.given_name
    //   const LastName = this.profile.family_name
    //   let firstInitial = firstName.substring(0, 1)
    //   let lastInitial = LastName.substring(0, 1)
    //   if(firstInitial){
    //     firstInitial = firstInitial.toUpperCase()
    //   }
    //   if(lastInitial){
    //     lastInitial = lastInitial.toUpperCase()
    //   }
    //   return `${firstInitial}${lastInitial}`
    // }
   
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
    min-width: 34px;
    width: 34px;
    padding: 2px;
    margin: 0;
    border-radius: 12px;
    margin-right: 10px;
  }
  .cliniti-logo{
    background-color: transparent!important;
    border: none!important;
    height: 48px!important;
    width: auto!important;
    padding: 2px!important;
    margin: 0;
    margin-right: 8px;
  }
  .top-menu-bar{
    z-index: 1000;
    width:100%;
    padding: 0 1rem!important;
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
  .dropdown-menu{
    border: 1px solid #555;
    border-radius: 5px;
    box-shadow: 0px 2px 7px 1px #999;
    padding: 8px 0px;
  }
  .dropdown-menu:focus, .dropdown-toggle:focus, .navbar-toggler:focus{
     outline: none;
  }
  .no-caret-drop .dropdown-toggle::after{
    display: none;
  }
  .modal-dialog{
    max-width: 1000px!important;
  }
  .modal-dialog .modal-header{
    padding: 0 12px;
  }
  .modal-dialog .modal-footer{
    padding: 0 12px;
  }
  .modal-dialog .modal-header .title{
    margin: auto 0;
  }
  .modal-dialog .modal-content{
    padding:0;
    border: 1px solid lightgray;
    border-radius: 6px;
  }
  .navbar-nav .active > .nav-link{
    color: rgb(54, 133, 255);
  }
   .logo-title{
      display:none;
    }
  @media (min-width: 576px){
    .logo-title{
      display:inline-block;
    }
  }
</style>