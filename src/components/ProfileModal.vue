<template>
  <b-modal
    id="ProfileModal"
    scrollable
    centered
    :header-bg-variant="'dark'"
    :header-text-variant="'light'"
    :body-bg-variant="'dark'"
    :body-text-variant="'light'"
    :footer-bg-variant="'dark'"
    :footer-text-variant="'light'"
    :hide-footer="true"
    body-class="p-0"
    size="xl"
  >

    <template #modal-header="{ close }">
      <h5 class="title">User Profile</h5>
      <b-button size="sm" class="modal-close-btn" text-decoration-none variant="outline-dark" @click="close()">
          &times;
      </b-button>
    </template>
    
    <b-card
      overlay
      img-src="/img/profile_background.jpg"
      img-alt="Card Image"
      text-variant="white"
      bg-variant="dark"
      border-variant="dark"
      align="left"
      title=""
      sub-title=""
      class="profile-card-full-height"
    >
  
       

    <b-card-text>
      <div class="w-100 picture-holder">
        <b-img-lazy class="ml-3" left thumbnail :src="profile.picture" :alt="initials"></b-img-lazy> 
      </div>
    </b-card-text>

    <b-card-text class="mb-2">
      <b-input-group>
        <template #prepend>
          <b-input-group-text class="transparent-input-title">Name</b-input-group-text>
        </template>
        <b-form-input disabled class="transparent-input" :value="profile.name"></b-form-input>
      </b-input-group>
    </b-card-text>

    <b-card-text class="mb-2">
      <b-input-group>
        <template #prepend>
          <b-input-group-text class="transparent-input-title">Updated at</b-input-group-text>
        </template>
        <b-form-input disabled class="transparent-input" :value="formatDate(profile.updated_at)"></b-form-input>
      </b-input-group>
    </b-card-text>

    <b-card-text class="mb-4">
      <b-input-group>
        <template #prepend>
          <b-input-group-text class="transparent-input-title">Token expiry date</b-input-group-text>
        </template>
        <b-form-input disabled class="transparent-input" :value="formatDate(profile.exp)"></b-form-input>
      </b-input-group>
    </b-card-text>

    <b-card-text >
      <b-button variant="secondary" class="ml-3 btn-sm" @click="logout">Logout</b-button><span class="ml-3 text-danger">App will stop working until you login again</span>
    </b-card-text>
  </b-card>

  </b-modal>
</template>





<script>

  const { remote, ipcRenderer } = window.require('electron')

  export default {
    data() {
      return {
      
      };
    },
    computed: {
      profile: {
        get(){
            return remote.getGlobal('userProfile').get()
          },
          set(newProfile){
            // not needed since logout calls main logoutUser function from 
            // ipcRenderer but it would be done like this
            return //remote.getGlobal('userProfile').set(newProfile)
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
    },
    created() {
      
    },
    methods: {
    async logout(){
        this.$confirm({
              message: `Are you sure you want to logout?`,
              button: {
                  no: 'Cancel',
                  yes: 'Continue'
              },
              callback: confirm => {
                if( confirm ) {
                  const { id } = remote.getCurrentWebContents()
                  ipcRenderer.send('logoutUser', id)

                }
              }
        })
      },
      formatDate(date){
        if(!date){
          return "unknown"
        }
        //date can be in date format "2020-12-31T14:11:48.688Z" or seconds format "1624976229"
        if(Number.isInteger(date)){
          date *= 1000 //to miliseconds
        }
        const d = new Date(date)
        return d.getDate() + '/' + (d.getMonth()+1) + '/' + d.getFullYear()
      }
      
    }
  };
</script>





<style scoped lang="scss">
  .picture-holder{
    height: 107px;
  }
  .transparent-input-title{
    background-color:rgba(0,0,0,0) !important;
    border:none !important;
    color: rgb(122, 122, 122)!important;
    font-size: 20px;
  }
  .transparent-input{
    background-color:rgba(0,0,0,0) !important;
    border:none !important;
    color: white!important;
    font-size: 20px;
  }
  .profile-card-full-height{
    height: calc(100vh - 60px);
  }
  .card .card-img{
    min-width: 100vw;
    height: calc(100vh - 60px);
    width: auto;
  }
</style>
