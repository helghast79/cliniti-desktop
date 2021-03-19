<template>
    
    <div>
        <b-button-toolbar class="image-browser-toolbar mt-1 mb-2" aria-label="Add node">
            <b-button-group class="mx-1">
                <b-dropdown variant="dark" class="" left text="Add Location">
                    <b-dropdown-item @click="addFolderDialog"><i class="fas fa-folder mr-2"></i>Folder</b-dropdown-item>
                    <b-dropdown-item @click="addPacsDialog"><i class="fas fa-server mr-2"></i>Pacs Server</b-dropdown-item>
                </b-dropdown>
                <b-dropdown variant="dark" left text="Options">
                    <b-dropdown-item></b-dropdown-item>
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

const   {remote, ipcRenderer, app} = require('electron'),
            dialog = remote.dialog,
            WIN = remote.getCurrentWindow(),
            fs = require('fs');

//import FileBrowserTree from '@/components/FileBrowserTree';
//import ImageBrowserTree from '@/components/ImageBrowserTree';
import FolderTree from '@/components/FolderTree'
import PacsTree from '@/components/PacsTree'

export default {
    name: 'ImageBrowser',
    components:{
        //FileBrowserTree: FileBrowserTree
        //ImageBrowserTree
        FolderTree,
        PacsTree
    },
    props:{
        
    },
    data () {
        return {
            nodes: [
                {
                    name: 'dataset 1',
                    type: 'folder', 
                    path: '/Users/helghast/Pictures/Medical Samples/dataset/'
                }
            ]
        }
    },
    computed: {
        // imageIds(){
        //     console.log(this.imageUrls)
        // }
    },
    mounted() {
    
    },
    beforeDestroy () {
    },
    watch:{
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
                        type: 'folder',
                        path: folderToAdd[0]
                    })
                }
            }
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
