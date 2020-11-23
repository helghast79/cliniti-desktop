<template>
  
  <div class="login">

    <form novalidate class="md-layout md-alignment-top-center" @submit.prevent="handleSubmit">
      <md-card class="md-layout-item md-size-50 md-secondary">
        <md-card-header>
          <div class="md-title">Connect to Clinity-Server</div>
        </md-card-header>

        <md-card-content>

            <div class="md-layout-item md-small-size-100">

                <md-field>
                    <label for="email">Email</label>
                    <md-input type="email" name="email" id="email" autocomplete="email" v-model="email" :disabled="loggingIn" />
                </md-field>

            </div>
            
            <div class="md-layout-item md-small-size-100">
                
                <md-field >
                    <label for="first-name">Password</label>
                    <md-input type="password" name="password" id="password" autocomplete="password" v-model="password" :disabled="loggingIn" />
                </md-field>

            </div>

        </md-card-content>

        <md-progress-bar md-mode="indeterminate" v-if="loggingIn" />

        <md-card-actions>
          <md-button type="submit" class="md-primary" :disabled="loggingIn">Login</md-button>
        </md-card-actions>
      </md-card>

     
    </form>

  </div>

</template>









<script>


  export default {
    name: 'Login',
    data: () => ({
      email: "", 
      password: "", 
      submitted: false
    }),
    computed: {
        loggingIn() {
            return this.$store.state.authentication.status.loggingIn;
        }
    },
    methods: {
        handleSubmit() {
            this.submitted = true;
            const { email, password } = this;
            if (email && password) {
                this.$store.dispatch("authentication/login", { email, password });
            }
        }
    }
  }

</script>





<style scoped >
 
 
</style>
