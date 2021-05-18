<template>
    <li class="folder-tree-list-item" ref="liFolderTreeList">
        <span class="toggle-folder-tree" @click="toggleNode" v-show="isExpanded">
            <i class="toggle-button fas fa-angle-down mr-2"></i>
        </span>
        <span class="toggle-folder-tree" @click="toggleNode" v-show="!isExpanded">
            <i class="toggle-button fas fa-angle-right mr-2"></i>
        </span>

        <span class="folder-tree-icon" @click.right.prevent="showContextMenu">
            <i class="fas fa-folder mr-2"></i>
        </span>

        <span :id="`node_${nodeIndex}`" :title="node.path" @click.right.prevent="showContextMenu">
            {{node.name}}
        </span>

        
        <b-button-group class="folder-control-group">
         
        </b-button-group>
        
        <b-button-group class="folder-control-group">
           <b-button class="file-type-filter-button" variant="light" @click="renameFolderDialog"><i class="toggle-button fas fa-edit"></i></b-button>
            <b-button class="file-type-filter-button" variant="danger" @click="deleteFolder"><i class="toggle-button fas fa-trash"></i></b-button>   
            <b-button class="file-type-filter-button" :variant="buttonVariant(node.showDcmFiles)" @click="toggleShowDcm">DCM</b-button>
            <b-button class="file-type-filter-button" :variant="buttonVariant(node.showNftFiles)" @click="toggleShowNft">NFT</b-button>
            <b-button class="file-type-filter-button" :variant="buttonVariant(node.showOtherFiles)" @click="toggleShowOther">Other</b-button>
        </b-button-group>

        <FolderTreeDetail
            v-if="isExpanded"
            :nodeIndex="nodeIndex"
            :parentOffset="parentOffset"
            :folderPath="node.path"
            :showDcm="node.showDcmFiles"
            :showNft="node.showNftFiles"
            :showOther="node.showOtherFiles"
        ></FolderTreeDetail>



        <aside class="vue-file-tree-context-menu" 
            ref="contextmenu" 
            v-show="contextMenuIsVisible">
        
            <div class="context-menu-title">{{contextMenuTitle}}</div>
        
            <div class="mt-1">
                <slot name="context-menu">
                    <div class="context-menu-item" @click="renameFolderDialog">Rename</div>
                    <div class="context-menu-item" @click="deleteFolder">Remove</div>
                </slot>
            </div>
        </aside>


        <b-modal
            class="rename-modal"
            ref="renameModal"
            title="Rename Folder"
            @ok="handleNewName"
            size="sm"
            >
            <form ref="form" @submit.stop.prevent="handleNewName">
                <b-form-group
                invalid-feedback="Name is required"
               
                >
                <b-form-input
                    id="name-input"
                    v-model="node.name"
                    required
                ></b-form-input>
                </b-form-group>
            </form>
        </b-modal>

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
        contextMenuIsVisible: false,
        contextMenuTitle: ""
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
    toggleShowDcm(){
        this.node.showDcmFiles = !this.node.showDcmFiles
       
        this.$parent.changeNodeViewOptions(this.nodeIndex, {
            showDcmFiles: this.node.showDcmFiles,
            showNftFiles: this.node.showNftFiles,
            showOtherFiles: this.node.showOtherFiles,
        })
    },
    toggleShowNft(){
        this.node.showNftFiles = !this.node.showNftFiles
        this.$parent.changeNodeViewOptions(this.nodeIndex, {
            showDcmFiles: this.node.showDcmFiles,
            showNftFiles: this.node.showNftFiles,
            showOtherFiles: this.node.showOtherFiles,
        })
    },
    toggleShowOther(){
        this.node.showOtherFiles = !this.node.showOtherFiles
        this.$parent.changeNodeViewOptions(this.nodeIndex, {
            showDcmFiles: this.node.showDcmFiles,
            showNftFiles: this.node.showNftFiles,
            showOtherFiles: this.node.showOtherFiles,
        })
    },
    showContextMenu(event){
            this.contextMenuIsVisible = true;
            this.contextMenuTitle = this.node.name
            const $contextMenu = this.$refs.contextmenu;
            $contextMenu.style.left = (event.clientX - this.parentOffset.left)+ 'px' ;
            $contextMenu.style.top = (event.clientY - this.parentOffset.top) + 'px';
    },
    clickedOutside(event) {
            if (!this.isInWhiteList(event.target)) this.contextMenuIsVisible = false;
        },
    isInWhiteList(el) { return false; },
    deleteFolder(){
        this.$parent.deleteFolder(this.nodeIndex)
    },
    renameFolderDialog(){
        this.$refs['renameModal'].show()
    },
    handleNewName(){
        this.$parent.renameFolder(this.nodeIndex, this.node.name)
    },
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
    if (typeof window !== 'undefined') {
        document.addEventListener('click', this.clickedOutside)
    }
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
  }
  .vue-file-tree-context-menu{
        z-index: 999999;
        position: absolute;
        background-color: #d6d0d0;
        color: #222;
        padding: 10px;
        border: 1px solid gray;
        border-radius: 10px;
        box-shadow: 0px 0px 5px 3px #797979;
    }
    .context-menu-title {
        margin: 0 -10px;
        padding: 0 10px;
        cursor: default;
        color: rgb(0, 0, 68);
        border-bottom: 1px solid gray;
    }
    .context-menu-item {
        cursor: pointer;
        margin: 0 -10px;
        padding: 0 10px;
    }
    .context-menu-item:hover{
        color: black;
        background: #bbb
    }
</style>