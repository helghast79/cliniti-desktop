<template>
     
    <VueFileTree
        :fileList="filteredNodes"
        :showDcm="showDcm"
        :showNft="showNft"
        :showOther="showOther"
        :parentOffset="parentOffset"
    ></VueFileTree>
    
</template>




<script>

import { ipcRenderer } from 'electron'
import VueFileTree from '@/components/VueFileTree.vue'

export default {
  name: 'FolderTreeDetail',
  components: {
      VueFileTree
  },
  props:{
      folderPath: String,
      nodeIndex: Number,
      showDcm: Boolean,
      showNft: Boolean,
      showOther: Boolean,
      parentOffset: Object
  },
  data() {
    return {
        fileList: [],
        filteredNodes: []
    }
  },
  created: function() {
    const self = this

    ipcRenderer.on('walkDirectory', (event, listOfFiles, updatedNodeIndex) => {
        console.log(listOfFiles)
        //check if we are getting an update for this node, otherwise ignore
        if(self.nodeIndex === updatedNodeIndex){
            self.fileList = listOfFiles
        }
    });
  },
  mounted(){
    this.rescan()
  },
  methods: {
    filterNodes() {   
      const self = this 

      function copy(o) {
        return Object.assign({}, o)
      }
    
      let f = (el) => {
        let keep = true

        if(el.isLeaf){
            if(el.data.type === 'dicom'){
               keep = self.showDcm
            
            }else if(el.data.type === 'nifti'){
                keep = self.showNft

            }else{
                keep = self.showOther
            }
            
        }else{
            //do the same for child files/folders
            if( el.children ) {
              keep = (el.children = el.children.map(copy).filter(f)).length
            }
        }
        return keep
      };
    
        this.filteredNodes = this.fileList.map(copy).filter(f)
        console.log(this.filteredNodes)
    },
    rescan() {
        ipcRenderer.send('rescan-directory', this.folderPath, this.nodeIndex)
    },
  },
  watch:{
      fileList(newVal, oldVal){
        this.filterNodes()
      },
      showDcm(newVal, oldVal){
        this.filterNodes()
      },
      showNft(newVal, oldVal){
        this.filterNodes()
      },
      showOther(newVal, oldVal){
        this.filterNodes()
      }
  }
}
</script>












<style scoped lang="scss">
 
</style>