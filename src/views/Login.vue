<template>
  <div class="container">
    <div class="row">
      <div class="col-lg-6 offset-lg-3 col-sm-10 offset-sm-1">
        <form class="text-center p-5 login-form" @submit.prevent="handleSubmit">
          <h1 class="mb-5 form-title">login</h1>
          <!-- email -->
          <div class="mb-5">
            <input
              type="email"
              id="email"
              v-model="email"
              name="email"
              class="form-control"
              :class="{ 'is-invalid': submitted && !email }"
              placeholder="Email"
              autocomplete="current-email"
            />
            <div v-show="submitted && !email" class="invalid-feedback">Email is required</div>
          </div>

          <!-- Password -->
          <div class="mb-5">
            <input
              type="password"
              id="password"
              class="form-control"
              :class="{ 'is-invalid': submitted && !password }"
              v-model="password"
              name="password"
              placeholder="password"
              autocomplete="current-password"
            />
            <div v-show="submitted && !password" class="invalid-feedback">Password is required</div>
          </div>

          <!-- Sign in button -->
          <center class="mb-5">
            <button
              class="btn btn-primary btn-block"
              type="submit"
              :disabled="loggingIn"
            >Sign in</button>
            <div class="loading-icon">
              <img
                v-show="loggingIn"
                src="data:image/gif;base64,R0lGODlhEAAQAPIAAP///wAAAMLCwkJCQgAAAGJiYoKCgpKSkiH/C05FVFNDQVBFMi4wAwEAAAAh/hpDcmVhdGVkIHdpdGggYWpheGxvYWQuaW5mbwAh+QQJCgAAACwAAAAAEAAQAAADMwi63P4wyklrE2MIOggZnAdOmGYJRbExwroUmcG2LmDEwnHQLVsYOd2mBzkYDAdKa+dIAAAh+QQJCgAAACwAAAAAEAAQAAADNAi63P5OjCEgG4QMu7DmikRxQlFUYDEZIGBMRVsaqHwctXXf7WEYB4Ag1xjihkMZsiUkKhIAIfkECQoAAAAsAAAAABAAEAAAAzYIujIjK8pByJDMlFYvBoVjHA70GU7xSUJhmKtwHPAKzLO9HMaoKwJZ7Rf8AYPDDzKpZBqfvwQAIfkECQoAAAAsAAAAABAAEAAAAzMIumIlK8oyhpHsnFZfhYumCYUhDAQxRIdhHBGqRoKw0R8DYlJd8z0fMDgsGo/IpHI5TAAAIfkECQoAAAAsAAAAABAAEAAAAzIIunInK0rnZBTwGPNMgQwmdsNgXGJUlIWEuR5oWUIpz8pAEAMe6TwfwyYsGo/IpFKSAAAh+QQJCgAAACwAAAAAEAAQAAADMwi6IMKQORfjdOe82p4wGccc4CEuQradylesojEMBgsUc2G7sDX3lQGBMLAJibufbSlKAAAh+QQJCgAAACwAAAAAEAAQAAADMgi63P7wCRHZnFVdmgHu2nFwlWCI3WGc3TSWhUFGxTAUkGCbtgENBMJAEJsxgMLWzpEAACH5BAkKAAAALAAAAAAQABAAAAMyCLrc/jDKSatlQtScKdceCAjDII7HcQ4EMTCpyrCuUBjCYRgHVtqlAiB1YhiCnlsRkAAAOwAAAAAAAAAAAA=="
              />
            </div>
          </center>

          <center class="footer-links">
            <p>
              Dont have an account?
              <router-link class="ml-2" to="/register">Register new</router-link>
            </p>

            <p>
              Forgot password?
              <router-link class="ml-2" to="/forgot">Recover</router-link>
            </p>
          </center>
        </form>
      </div>
    </div>
  </div>
</template>




<script>
export default {
  data() {
    return {
      email: "", 
      password: "", 
      submitted: false
    };
  },
  computed: {
    loggingIn() {
      return this.$store.state.authentication.status.loggingIn;
    }
  },
  created() {
    // reset login status
    //this.$store.dispatch('authentication/logout');
  },
  methods: {
    handleSubmit(e) {
      this.submitted = true;
      const { email, password } = this;
      if (email && password) {
        this.$store.dispatch("authentication/login", { email, password });
      }
    }
  }
};
</script>





<style scoped lang="scss">

.form-title {
  font-variant: small-caps;
}
.login-form {
  margin-top: 70px;
  height: auto;
  box-shadow: 0px 0px 10px 5px #e0e0e0;
  border: 1px solid white;
  border-radius: 4px;
}
.footer-links {
  font-size: 13px;
}
.footer-links p {
  margin-bottom: 5px;
}
.loading-icon {
  position: relative;
}
.loading-icon img {
  position: absolute;
  top: 15px;
  left: 0;
  right: 0;
  margin: auto;
}
</style>
