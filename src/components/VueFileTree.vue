<template>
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
            @externaldrop.prevent="onExternalDropHandler">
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
</template>








<script>
import path from 'path';
import util from 'util';
import splitter from '@/utils/splitPath';
import mime from 'mime';
import slVueTree from 'sl-vue-tree';

//import VueDraggableResizable from 'vue-draggable-resizable'

export default {
    data() {
        return {
            nodes: [],
            contextMenuTitle: "",
            contextMenuIsVisible: false,
        }
    },
    props:{
        fileList: Array,
        showDcm: Boolean,
        showNft: Boolean,
        showOther: Boolean,
        parentOffset: Object
    },
    components: {
        'sl-vue-tree': slVueTree,
        //'vue-draggable-resizable': VueDraggableResizable
    },
    created() {
        /*
         * Derived from Buefy's b-dropdown
         * https://github.com/buefy/buefy/blob/dev/src/components/dropdown/Dropdown.vue
         */
        if (typeof window !== 'undefined') {
            document.addEventListener('click', this.clickedOutside)
        }
    },
    mounted(){
       
       
    },
    watch:{
        fileList(newVal, oldVal){
            this.nodes = newVal
        }
    },
    methods: {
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
            this.$refs.slvuetree.updateNode(node[0].path, { isSelected: !node[0].isSelected });
        },
        nodeToggle(node, event) {
           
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

</style>