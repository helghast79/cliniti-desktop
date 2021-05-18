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

        <div class="image-browser-tree">
             <ul class="list-of-nodes">
                <template v-for="(node, index) in nodes">
                    <FolderTree v-if="node.type === 'folder'" :node="node" :key="index" :nodeIndex="index"></FolderTree>
                    <PacsTree v-else-if="node.type === 'pacs'" :node="node" :key="index" :nodeIndex="index"></PacsTree>
                </template>
            </ul>
            
        </div>

    </div>
   
   
</template>









<script> 

const   {remote} = require('electron'),
        dialog = remote.dialog,
        path = require('path')

import FolderTree from '@/components/FolderTree'
import PacsTree from '@/components/PacsTree'


export default {
    name: 'ImageBrowser',
    components:{
        FolderTree,
        PacsTree
    },
    props:{
        
    },
    data () {
        return {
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
        nodes(){
            return  this.$store.state.userData.imageBrowserNodes
        }
        // imageIds(){
        //     console.log(this.imageUrls)
        // }
    },
    mounted() {
    
    },
    beforeDestroy () {
    },
    watch:{
        nodes(newVal, oldVal){
            this.$store.dispatch('userData/saveImageBrowserState', this.nodes, { root: true })
        }
        // imageUrls: function (newVal, oldVal) {
        //     console.log('imageUrls changed in cornerstone canvas', newVal)
        // }
    },
    methods:{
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
    }
}

</script>





<style scoped lang="scss">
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
