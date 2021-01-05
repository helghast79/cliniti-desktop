<template>
 

  <b-nav-item-dropdown right class="p-0 mr-0 ml-2 no-caret-drop menu-item-with-text">
    <template v-slot:button-content>
      <em>
        <i class="fas fa-layer-group"></i>
       <br class="collapse-gone">
      </em>
      <span class="item-title">Segmentations</span>
    </template>
    <b-dropdown-item >Aaaaa</b-dropdown-item>
    <div role="separator" class="dropdown-divider"></div>
    <b-dropdown-item>Bbbbbb</b-dropdown-item>
   
  </b-nav-item-dropdown>

           
       
</template>



<script>
  

export default {
  name: 'NavDropdownSegmentation',
  components:{
    
  },
  created() {
   
  },
  methods: {
   
  },
  computed: {
    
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
    .menu-item-with-text{
      line-height: 19px;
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