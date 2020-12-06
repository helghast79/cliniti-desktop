<template>
    <div id="ohif">
        <div id="root"></div>
    </div>
</template>



<script>
import * as xhook from 'xhook'
import store from '@/store'

import { installViewer } from '@ohif/viewer'

import OHIFExtDicomSeg from '@/assets/external/OHIFExtDicomSeg/index.umd.js'
import OHIFExtDicomP10Downloader from '@/assets/external/OHIFExtDicomP10Downloader/index.umd.js'

//import http from 'tauri/api/http'
const host = 'http://localhost:8001/pacs' //'http://localhost:8001/pacs'
const user = store.state.authentication.user

//specific for ohif viewer
//window.PUBLIC_URL = '/';

 

xhook.before(function(request) {
    console.log(request.url, request.method)
  //override requests to pacs
  if (request.url.match(/clinity.pt\/pacs/i)) {
    console.log('overriding requet url: ', request.url)
    let urlPatched = request.url
    //change host
    urlPatched = urlPatched.replace(/clinity\.pt\/pacs/i, host)
    //remove date limitation
    urlPatched = urlPatched.replace(/&StudyDate=[0-9]{8}-[0-9]{8}/gi,'')

    //add userId to get parameters
    if( urlPatched.indexOf('?')>0  && user){
        urlPatched += `&user=${user.profile.id}`;
    }else{
        urlPatched += `?user=${user.profile.id}`;
    }
    //change the request url
    console.log('patched url to: ',urlPatched)
    request.url = urlPatched;
  }

});




const ohifViewerConfig = {
  segmentationConfig: {
    uploadSegmentationsUrl: `localhost:8001/resources/upload-dicom-seg`,
  },
  routerBasename: '/',
  extensions: [OHIFExtDicomSeg, OHIFExtDicomP10Downloader],
  showStudyList: true,
  filterQueryParam: true,
  servers: {
    dicomWeb: [ {
        name: 'Orthanc',
        wadoUriRoot: `clinity.pt/pacs/wado`,
        qidoRoot: `clinity.pt/pacs/dicom-web`,
        wadoRoot: `clinity.pt/pacs/dicom-web`,
        qidoSupportsIncludeField: true,
        imageRendering: 'wadors',
        thumbnailRendering: 'wadors',
        enableStudyLazyLoad: true
    }],
  },


}
const containerId = 'ohif'
const componentRenderedOrUpdatedCallback = function() {
    console.log('OHIF Viewer rendered/updated');
};




export default {
  name: 'OhifViewer',
  methods: {
    
  },
  computed: {
    
  },
  mounted(){
   installViewer(
        ohifViewerConfig,
        containerId,
        componentRenderedOrUpdatedCallback
    );

  }
}
</script>








<style lang="scss">


    //@import '@/assets/ohif/app.distribution.css';


    #ohif .entry-header.header-big{
        display:none;
    }
    #ohif .study-list-container{
        padding:0!important;
        position:relative!important;
    }
    #ohif .table-head-background{
        display:none!important;
    }
    .notification-bar{
        display:none!important;
    }
    #ohif .FlexboxLayout .sidepanel{
        height:calc(100vh - 222px)!important;
        padding-right:10px;
    }
    canvas.cornerstone-canvas{
        height: calc(100vh - 230px)!important;
       
    }
</style>









  


