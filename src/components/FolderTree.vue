<template>
    <li>
        <span @click="toggleNode" v-show="isExpanded">
            <i class="toggle-button fas fa-angle-down mr-2"></i>
        </span>
        <span @click="toggleNode" v-show="!isExpanded">
            <i class="toggle-button fas fa-angle-right mr-2"></i>
        </span>

        <i class="fas fa-folder mr-2"></i>

        <span :id="`node_${nodeIndex}`">{{node.name}}</span>

        <b-button class="pacs-organization-button" :variant="buttonVariantOrganization" @click="()=>(pacsOrganization = !pacsOrganization)"><i class="fas fa-id-card"></i></b-button>


        <b-tooltip :target="`node_${nodeIndex}`" :title="node.path" triggers="hover">
               {{node.path}}
        </b-tooltip>

        <FolderTreeDetail v-if="isExpanded" :folderPath="node.path" :organize="pacsOrganization"></FolderTreeDetail>
    </li>
    
</template>









<script>
const path = require('path');
const util = require('util');
import { messageBus } from '@/main.js';
import { ipcRenderer } from 'electron';

import FolderTreeDetail from '@/components/FolderTreeDetail'

export default {
  name: 'FolderTree',
  components: {
      FolderTreeDetail
  },
  props:{
      nodeIndex: Number,
      node: Object
  },
  data() {
    return {
        isExpanded: false,
        pacsOrganization: false
    }
  },
  computed:{
    buttonVariantOrganization(){
        return this.pacsOrganization === true ? 'primary' : 'secondary'
    }
  },
  methods: {
    toggleNode(){
        this.isExpanded = !this.isExpanded
        console.log( this.isExpanded)
    }
  },
  created: function() {
    
  },
  mounted(){
     
  },
  
}
</script>












<style scoped lang="scss">
  
  .toggle-button{
      cursor: pointer;
  }
  .pacs-organization-button{
    padding: 1px 5px;
    line-height: 8px;
    margin-right: 10px;
    float: right;
    margin-top: 3px;
  }
</style>