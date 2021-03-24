<template>
    <li class="folder-tree-list-item" ref="liFolderTreeList">
        <span class="toggle-folder-tree" @click="toggleNode" v-show="isExpanded">
            <i class="toggle-button fas fa-angle-down mr-2"></i>
        </span>
        <span class="toggle-folder-tree" @click="toggleNode" v-show="!isExpanded">
            <i class="toggle-button fas fa-angle-right mr-2"></i>
        </span>

        <span  class="folder-tree-icon">
            <i class="fas fa-folder mr-2"></i>
        </span>

        <span :id="`node_${nodeIndex}`" :title="node.path">{{node.name}}</span>

        
        
        <b-button-group class="folder-control-group">
            <b-button class="file-type-filter-button" :variant="buttonVariant(showDcmFiles)" @click="()=>(showDcmFiles = !showDcmFiles)">DCM</b-button>
            <b-button class="file-type-filter-button" :variant="buttonVariant(showNftFiles)" @click="()=>(showNftFiles = !showNftFiles)">NFT</b-button>
            <b-button class="file-type-filter-button" :variant="buttonVariant(showOtherFiles)" @click="()=>(showOtherFiles = !showOtherFiles)">Other</b-button>
        </b-button-group>

        <FolderTreeDetail
            v-if="isExpanded"
            :parentOffset="parentOffset"
            :folderPath="node.path"
            :showDcm="showDcmFiles"
            :showNft="showNftFiles"
            :showOther="showOtherFiles"
        ></FolderTreeDetail>
    </li>
    
</template>









<script>
const path = require('path');
const util = require('util');
//import { messageBus } from '@/main.js';
//import { ipcRenderer } from 'electron';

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
        showDcmFiles: true,
        showNftFiles: true,
        showOtherFiles: false
    }
  },
  computed:{
    buttonVariantOrganization(){
        return this.pacsOrganization === true ? 'primary' : 'secondary'
    },
    parentOffset(){
        const pos = this.$refs.liFolderTreeList.getBoundingClientRect()
        return {
            left: pos.left,
            top: pos.top
        }
    }
  },
  methods: {
    buttonVariant(selected){
        if(selected){
            return 'success'
        }else{
            return 'secondary'
        }
    },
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
  
  .toggle-button{
      cursor: pointer;
  }
  .file-type-filter-button{
    font-variant: all-small-caps;
    font-size: 12px;
    padding: 0px 4px;
    line-height: 15px;
  }
  .toggle-folder-tree > svg{
      font-size: 22px;
      position: absolute;
  }
  .toggle-folder-tree > svg.fa-angle-right{
        bottom: 1px;
  }
  .toggle-folder-tree > svg.fa-angle-down{
        top:0px
  }
  .folder-tree-icon{
      margin-left:25px;
  }
  .folder-tree-list-item{
      position: relative;
  }
  .folder-control-group{
    position: absolute;
    right: 3px;
    top:4px;
    // float: right;
    // margin-right: 10px;
    // margin-top: 3px;
  }
</style>