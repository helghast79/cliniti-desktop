<template>
  <b-nav-item :disabled="!imageLoaded" class="p-0 mr-0 ml-2 menu-item-with-text" @click="showSegmentationPanel">
      <i class="fas fa-layer-group"></i>
      <br class="collapse-gone">
      <span class="item-title">Segmentations</span>
  </b-nav-item> 
</template>



<script>
  export default {
    name: 'NavDropdownSegmentation',
    methods: {
      showSegmentationPanel(){
        this.$store.dispatch('app/toggleSegmentationPanel', { root: true })
      },
    },
    computed: {
      imageLoaded() {
          return this.$store.state.app.imageLoaded;
      }
    }
  }
</script>







<style scoped lang="scss">
  .item-title{
    font-size: 16px;
    margin-left: 15px;
  }
  .collapse-gone{
    display:none;
  }

  @media (min-width: 576px){
    .dropdown-item-with-text a{
      text-overflow: ellipsis;
      overflow-x: hidden;
      max-width: 110px;
    }
    .item-title{
      font-size: 13px;
      margin-left: 0;
    }
    .collapse-gone{
      display: block;
    }
  }
</style>