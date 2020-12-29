<template>
  <div>
    <div>
      <img :src="profile.picture">
      <h2>{{ profile.name }}</h2>
      <p>{{ profile.email }}</p>
    </div>

    <div>
      <pre>{{ JSON.stringify(profile) }}</pre>
    </div>
  </div>
</template>





<script>

 const { remote } = window.require('electron')


export default {
  data() {
    return {
     
    };
  },
  computed: {
    profile(){ return remote.getGlobal('profile') || null },
  },
  created() {
    
  },
  methods: {
   
  }
};
</script>





<style scoped lang="scss">

</style>
