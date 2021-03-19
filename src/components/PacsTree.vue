<template>
   <div>
     Pacs
   </div>
    
</template>









<script>

import { ipcRenderer } from 'electron';


export default {
  name: 'PacsTree',
  components: {
      
  },
  props:{
      nodeIndex: Number,
      node: Object
  },
  data() {
    return {
        isExpanded: false
    }
  },
  methods: {
    toggleNode(){
      this.isExpanded = !this.isExpanded
    }
  },
  created: function() {
    
  },
  mounted(){
     
  },
  
}
</script>












<style scoped lang="scss">
  .list-of-nodes {
    width: 100%;
    height: 100%;
  }
  .toggle-button{
      cursor: pointer;
  }
</style>