<template>
    
    <div>
        <b-button-toolbar class="image-browser-toolbar mt-1 mb-2" aria-label="Add node">
            <b-button-group class="mx-1">
                <b-dropdown variant="dark" class="" left text="+">
                    <b-dropdown-item @click="addFolderDialog"><i class="fas fa-folder mr-2"></i>Folder</b-dropdown-item>
                    <b-dropdown-item @click="addPacsDialog"><i class="fas fa-server mr-2"></i>Pacs Server</b-dropdown-item>
                </b-dropdown>
                <b-dropdown variant="dark">
                    <template v-slot:button-content>
                        <em>
                            <i class="fas fa-cogs small-icon"></i>
                        </em>
                    </template>
                    <b-dropdown-item>some option</b-dropdown-item>
                </b-dropdown>
                
            </b-button-group>
        </b-button-toolbar>

        <!-- <div class="image-browser-tree">
             <ul class="list-of-nodes">
                <template v-for="(node, index) in nodes">
                    <FolderTree v-if="node.type === 'folder'" :node="node" :key="index" :nodeIndex="index"></FolderTree>
                    <PacsTree v-else-if="node.type === 'pacs'" :node="node" :key="index" :nodeIndex="index"></PacsTree>
                </template>
            </ul>
            
        </div> -->




        <span>
            <sl-vue-tree
                    ref="slvuetree"
                    :value="nodes"
                    :allowMultiselect="false"
                    @nodeclick="nodeClick"
                    @nodedblclick="nodeDoubleClick"
                    @select="nodeSelect"
                    @toggle="nodeToggle"
                    @drop="nodeDrop"
                    @nodecontextmenu="nodeContextMenu"
                   @externaldrop.prevent="onExternalDropHandler"
                   >
                <template v-if="!node.isLeaf" slot="toggle" slot-scope="{ node }" style="width:12px">
                    <span v-show="node.isExpanded">
                        <i class="fas fa-angle-down"></i>
                    </span>
                    <span v-show="!node.isExpanded">
                        <i class="fas fa-angle-right"></i>
                    </span>
                </template>
                
                <template slot="title" slot-scope="{ node }">
                
                        <span v-if="node.isLeaf" class="file-type-symbol" :class="node.data.type">{{selectIcon(node.data.type)}}</span>
                        <span class="node-title" :class="node.data.type" :title="node.title">{{node.title}}</span>
                
                
                </template>

                <template slot="sidebar" slot-scope="{ node }">
                    <i v-if="node.data.isModified" class="fas fa-circle"></i>
                </template>

            </sl-vue-tree>
            
            <aside class="vue-file-tree-context-menu" 
                    ref="contextmenu" 
                    v-show="contextMenuIsVisible">
                
                <div class="context-menu-title">{{contextMenuTitle}}</div>
                
                <div class="mt-1">
                    <slot name="context-menu">
                        <div class="context-menu-item" @click="removeNode">Details...</div>
                        <div class="context-menu-item" @click="removeNode">Anonymize</div>
                        <div class="context-menu-item" @click="removeNode">Remove</div>
                    </slot>
                </div>
            </aside>
        
        </span>


    </div>
   
   
</template>









<script> 

const   {remote} = require('electron'),
        dialog = remote.dialog,
        path = require('path'),
        util = require('util')
        

import { ipcRenderer } from 'electron'
import slVueTree from 'sl-vue-tree'

// import FolderTree from '@/components/FolderTree'
// import PacsTree from '@/components/PacsTree'


export default {
    name: 'ImageBrowser',
    components:{
        'sl-vue-tree': slVueTree,
        // FolderTree,
        // PacsTree
    },
    props:{
        
    },
    data () {
        return {
            contextMenuTitle: "",
            contextMenuIsVisible: false,
            // nodes: [
            //     {
            //         name: 'dataset 1',
            //         type: 'folder', 
            //         path: '/Users/helghast/Pictures/Medical Samples/teste_clinity/'
            //     }
            // ]
        }
    },
    computed: {
       
        nodes:{
            get(){
                return  this.$store.state.userData.imageBrowserNodes
            },
            set(updatedNodes){
                //save the nodes without the current state of expanded and children
                const curatedNodes = updatedNodes.map(n=>{
                    if(n.data.type === 'folder'){
                        return {
                            title: n.title,
                            data: n.data,
                            isLeaf: false, isExpanded: false, isDraggable:false
                        }
                    }else if(n.data.type === 'pacs'){
                        return {
                            title: n.title,
                            data: n.data,
                            isLeaf: false, isExpanded: false, isDraggable:false,
                        } 
                    }
                })
                this.$store.dispatch('userData/saveImageBrowserState', curatedNodes)
                return updatedNodes
            } 
        }
        // imageIds(){
        //     console.log(this.imageUrls)
        // }
    },
    mounted() {
        // this.nodes = [
        //             {title: 'dataset Clinity', path:'/Users/helghast/Pictures/Medical Samples/anonymized_dataset_clinity', isLeaf: false, isExpanded: false, isDraggable:false, data: {type: 'folder', path:'/Users/helghast/Pictures/Medical Samples/anonymized_dataset_clinity'}},
        //             {title: 'Pacs', isLeaf: false, isExpanded: false, isDraggable:false, data: {type: 'pacs', config: {aetTitle: '', ip:'', port:0}}},
                    
        //             // { title: 'Folder2', isExpanded: true, children: [
        //             //     {title: 'Item3', isLeaf: true},
        //             //     {title: 'Item4', isLeaf: true}
        //             // ]}
        //         ]
        /*
         * Derived from Buefy's b-dropdown
         * https://github.com/buefy/buefy/blob/dev/src/components/dropdown/Dropdown.vue
         */
        if (typeof window !== 'undefined') {
            document.addEventListener('click', this.clickedOutside)
        }

       
    },
    beforeDestroy () {
    },
    watch:{
        // nodes(newVal, oldVal){
        //     this.$store.dispatch('userData/saveImageBrowserState', this.nodes, { root: true })
        // }
        // imageUrls: function (newVal, oldVal) {
        //     console.log('imageUrls changed in cornerstone canvas', newVal)
        // }
    },
    methods:{
         removeNode(event){
            this.contextMenuIsVisible = false;
            const $slVueTree = this.$refs.slVueTree;
            const paths = this.$refs.slVueTree.getSelected().map(node => node.path);
            this.$refs.slVueTree.remove(paths);
        },
        selectIcon(nodeType){
            if(nodeType === "dicom"){
                return 'DCM'
            }else if( nodeType === "nifti"){
                return 'NFT'
            }else if( nodeType === "image"){
                 return 'IMG'
            }else if( nodeType === "other"){
                return '?'
            }

        },
        nodeClick(node, event) {
        },
        nodeDoubleClick(node, event) {
            
            if (!node.isLeaf) {
                this.$refs.slvuetree.onToggleHandler(event, node);
                return;
            }else{
               const filePath = `${node.data.root}${node.data.pathname}`
               if(node.data.type === 'nifti'){
                   this.$router.push({  name: 'NiftiViewer', params: {filePath: filePath } })
               }

            }

            //this.$emit('nodeDoubleClick', node);
        },
        nodeSelect(node, event) {
            this.$refs.slvuetree.updateNode(node[0].path, { isSelected: !node[0].isSelected })
        },
        async nodeToggle(node, event) {
          

            if( node.data.type === 'folder' && !node.isExpanded){
               //refresh contents of folder
                node.children = await ipcRenderer.invoke('rescan-directory2', node.data.path)
            }

             console.log(this.nodes)
        },
        nodeDrop(node) {
            this.$emit('nodeDrop', node);
        },
        nodeContextMenu(node, event) {
            
            this.contextMenuIsVisible = true;
            this.contextMenuTitle = node.title
            const $contextMenu = this.$refs.contextmenu;
            $contextMenu.style.left = (event.clientX - this.parentOffset.left)+ 'px' ;
            $contextMenu.style.top = (event.clientY - this.parentOffset.top) + 'px';
        },
        addFolderDialog(){
            let folderToAdd = dialog.showOpenDialogSync({title: 'Select folder to scan for images', properties: ['openDirectory'] })
            if(folderToAdd){
                //check if folder is not already added
                const alreadyExists = this.nodes.some(n => {
                    if(n.type === 'folder' && folderToAdd.indexOf(n.path) >=0){
                        return true
                    }
                })
                if(!alreadyExists){
                    

                    this.nodes.push({
                        name: path.parse(folderToAdd[0]).name,
                        type: 'folder',
                        path: folderToAdd[0],
                        showDcmFiles: true,
                        showNftFiles: true,
                        showOtherFiles: false
                    })
                    
                }
            }
        },
        renameFolder(index, newName){
            this.nodes[index].name = newName
            this.$store.dispatch('userData/saveImageBrowserState', this.nodes, { root: true })
        },
        deleteFolder(index){
            this.nodes.splice(index, 1)
            this.$store.dispatch('userData/saveImageBrowserState', this.nodes, { root: true })
        },
        changeNodeViewOptions(index, newOptions){
            this.nodes[index].showDcmFiles = newOptions.showDcmFiles
            this.nodes[index].showNftFiles = newOptions.showNftFiles
            this.nodes[index].showOtherFiles = newOptions.showOtherFiles
            this.$store.dispatch('userData/saveImageBrowserState', this.nodes, { root: true })
        },
        addPacsDialog(){
            console.log('add pacs')
        },
        /**
         * Close dropdown if clicked outside.
         * Derived from Buefy's b-dropdown
         * https://github.com/buefy/buefy/blob/dev/src/components/dropdown/Dropdown.vue
         */
        clickedOutside(event) {
            if (!this.isInWhiteList(event.target)) this.contextMenuIsVisible = false;
        },
        // If the "clickOutside" is on a target where we should ignore the click
        // then we should ignore this.  
        // See: https://github.com/buefy/buefy/blob/dev/src/components/dropdown/Dropdown.vue
        isInWhiteList(el) { return false; },
        onExternalDropHandler(cursorPosition, event) {
            console.log('external drop', cursorPosition, util.inspect(event));
        }
    }
}

</script>





<style scoped lang="scss">
 @import url('~@/assets/css/sl-vue-tree-dark.css'); 
   
    ::v-deep .sl-vue-tree.sl-vue-tree-root{
        background-color: #4e4e4e;
        margin-right: 5px;
        border: none;
        border-radius: 0;
    }              
    ::v-deep .sl-vue-tree-nodes-list{
        margin-left: 17px;
        border-left: 1px solid gray;
    }
    ::v-deep .sl-vue-tree-root > .sl-vue-tree-nodes-list{
        margin-left: 7px;
        border-left: 1px solid gray;
    }
    ::v-deep .sl-vue-tree-node-item.sl-vue-tree-node-is-folder{
        margin-left: 0px;
        padding-left: 10px;
    }
    ::v-deep .sl-vue-tree-toggle{
        width:15px;
        font-size: 22px;
        cursor: pointer;
    }
    ::v-deep .sl-vue-tree-toggle > span > svg.fa-angle-down{
        position: absolute;
        top: 1px;
    }
    ::v-deep .sl-vue-tree-toggle > span > svg.fa-angle-right{
        position: absolute;
        top: 1px;
    }
    ::v-deep .sl-vue-tree-gap{
        width: 0;
    }
    ::v-deep .sl-vue-tree-title{
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }
    ::v-deep .sl-vue-tree-selected > .sl-vue-tree-node-item{
        background-color: transparent;
        font-weight: bold;
        border-top: 1px solid gray;
        border-bottom: 1px solid gray;
        border-right: 1px solid gray;
        background-color: #3e3e3e;
    }
    ::v-deep .sl-vue-tree-node-item{
        line-height: 24px;
    }


    ::v-deep .file-type-symbol{
        font-size: 10px;
        margin: 0 3px;
        padding: 0 2px;
        font-variant: all-small-caps;
        font-weight: bold;
        color:rgb(255, 102, 102);
    }
    ::v-deep .file-type-symbol.dicom{
        color: yellow;
    }
    ::v-deep .file-type-symbol.nifti{
        color: rgb(0, 174, 255);
    }
    ::v-deep .node-title{
        font-size: 13px;
        color:rgb(146, 146, 146)
    }
    ::v-deep .node-title.dicom{
        // color:rgb(255, 255, 255);
        color: rgb(255, 255, 185);
    }
    ::v-deep .node-title.nifti{
        color:rgb(142, 204, 255);
    }
    
    .vue-file-tree-context-menu{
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
        // background: -webkit-linear-gradient(#22f, #293);
        // -webkit-background-clip: text;
        // -webkit-text-fill-color: transparent;
    }
 .image-browser-toolbar{
     width: 100%;
 }
 ::v-deep .image-browser-toolbar  button.btn{
    padding: 0px 10px;
    height: 26px;
    font-size: 13px;
 }
 .image-browser-tree{
     width: 100%;
     height: calc(100vh - 103px);
     overflow-x: hidden;
     overflow-y: auto;
     text-align: left;
 }
 .list-of-nodes {
    width: 100%;
    height: calc(100% - 20px);
    margin-bottom: 20px;
    padding-left: 5px;
  }
</style>
