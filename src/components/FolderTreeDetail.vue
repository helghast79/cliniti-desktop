<template>
     
    <b-table-simple borderless hover small responsive class="py-1 pr-1 pl-0">
        <b-thead class="hidden_header" head-variant="dark">
            <b-progress v-if="filesToProcess>0 && filesProcessed<filesToProcess" :value="filesProcessed" :max="filesToProcess" show-progress animated></b-progress>
        </b-thead>


        <!-- <b-thead class="hidden_header" head-variant="dark">
            <b-tr>
                <b-th class="toggle-study-col"></b-th>
                <b-th class="toggle-series-col"></b-th>
                <b-th class="toggle-intance-col"></b-th>
                <b-th class="name-col">Study</b-th>
                <b-th class="delete-col"></b-th>
            </b-tr>
        </b-thead> -->
        <b-tbody>

        <template v-for="(study, index_study) in dicomList">
            <tr class="study-row" :key="study.id">
            <td class="toggle-study-col">
                <b-button class="btn-xs-angle-incon" variant="link" v-if="study.items" @click="()=>{study.childIsVisible = !study.childIsVisible}">
                    <span v-show="study.childIsVisible"><i  class="fas fa-angle-down"></i></span>
                    <span v-show="!study.childIsVisible"><i class="fas fa-angle-right"></i></span>
                </b-button>
            </td>
            <td colspan="3" class="name-col" v-html="study.name">{{study.name}}</td>
            <td class="delete-col">
                <b-button class="btn-xs-trash-incon" variant="link">
                    <i class="fas fa-trash"></i>
                </b-button>
            </td>
            </tr>
            
            <template v-for="(series, index_series) in study.items">
            <tr class="series-row"  v-if="study.childIsVisible" :key="series.id" >
                <td :class="{ 'vertical-right': index_series !== study.items.length -1,'corner-right': index_series === study.items.length -1 }" class="toggle-study-col"></td>
                <td class="toggle-series-col">
                <b-button class="btn-xs-angle-incon" variant="link" v-if="series.items" @click="()=>{series.childIsVisible = !series.childIsVisible}">
                    <span v-show="series.childIsVisible"><i  class="fas fa-angle-down"></i></span>
                    <span v-show="!series.childIsVisible"><i class="fas fa-angle-right"></i></span>
                </b-button>
                </td>
                <td colspan="2" class="name-col" v-html="series.name">{{series.name}}</td>
                <td class="delete-col">
                <b-button class="btn-xs-trash-incon" variant="link">
                    <i class="fas fa-trash"></i>
                </b-button>
                </td>
            </tr>
            
            <template v-for="(instance,index_instance) in series.items">
                <tr class="study-row" v-if="study.childIsVisible && series.childIsVisible" :key="instance.id" >
                <td :class="{'vertical': index_series !== study.items.length -1}" class="toggle-study-col"></td>
                <td :class="{
                    'vertical-right': index_instance !== series.items.length -1,
                    'corner-right': index_instance === series.items.length -1
                    }" class="toggle-series-col"></td>
                <td class="toggle-instance-col"></td>
                <td class="name-col" v-html="instance.name">{{instance.name}}</td>
                <td class="delete-col">
                    <b-button class="btn-xs-trash-incon" variant="link">
                    <i class="fas fa-trash"></i>
                    </b-button>
                </td>
                </tr>
            </template>

            </template>
        </template>
        
        </b-tbody>
        <b-tfoot>
        <b-tr>
            
        </b-tr>
        </b-tfoot>

    </b-table-simple>
</template>




<script>
const path = require('path');
const util = require('util');
//import { messageBus } from '@/main.js';
import { ipcRenderer } from 'electron';

//import slVueTree from 'sl-vue-tree';

export default {
  name: 'FolderTreeDetail',
  components: {
      //'sl-vue-tree': slVueTree
  },
  props:{
      folderPath: String,
      organize: Boolean
  },
  data() {
    return {
        fileList: [],
        dicomList: [],
        filesProcessed: 0,
        filesToProcess:0
    }
  },
  calculated:{
       
  },
  
  created: function() {
    const self = this

    ipcRenderer.on('walkDirectory', (event, listOfFiles) => {
      
       this.fileList = listOfFiles
    });

    ipcRenderer.on('file-scanned', (event, file, filetype, dicomList) => {
        this.filesProcessed++
        this.dicomList = dicomList
       //console.log(file, filetype)
    });

    //   messageBus.$on('file', (fn, stat) => {
    //       console.log(stat)
    //     //self.dicomList =   
    //     //this.$refs.filetree.addPathToTree(fn, stat, false);
    //   });
    //   messageBus.$on('directory', (fn, stat) => { 
    //     //this.$refs.filetree.addPathToTree(fn, stat, true);
    //   });
  },
  mounted(){
      this.rescan()
  },
  watch:{
        fileList(newFileList, oldFileList){
            console.log('filelist changed')
            
            this.filesToProcess = newFileList.length

            for(const filePath of newFileList){
                this.scanFile(filePath)
            }
        }
  },
  methods: {
      
    rescan() {
        this.filesProcessed = 0
        ipcRenderer.send('rescan-directory', this.folderPath)
    },
    scanFile(filePath){
        ipcRenderer.send('scan-file', filePath, this.dicomList)
    }
  }
}
</script>












<style scoped lang="scss">
 
</style>