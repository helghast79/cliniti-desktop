<template>
    <div id="ohif"></div>
</template>










<script>
import * as xhook from 'xhook'

import { installViewer } from '@ohif/viewer'

 //import http from 'tauri/api/http'

window.xhook = xhook

xhook.before(function(request) {
  //override request header 'Content-type'
  console.log(request.url)
  request.url = 'https://clinity.pt/pacs/dicom-web/studies?user=5df69630f9b17c4f8f3448b2&study=';

});


const userId="5df69630f9b17c4f8f3448b2";
//window.http=http


// window.XMLHttpRequest.prototype.open = function(method, url, async, user, password) {
//     //url = url.replace('http://localhost:8001', host);
 
//     //add userId to get parameters
//     if( url.indexOf('?')>0 ){
//         url += `&user=${userId}`;
//     }else{
//         url += `?user=${userId}`;
//     }
//     const studyId='';
//     url += `&study=${studyId}`;
// console.log(`http://${url}`)

    

//     //return oldXHROpen.apply(this, arguments);
// }



//var open = window.XMLHttpRequest.prototype.open
//   send = window.XMLHttpRequest.prototype.send;
// console.log(send)
function openReplacement(method, url, async, user, password) {
  
  url = url.replace(/&StudyDate=[0-9]{8}-[0-9]{8}/gi,'')
  //url = "http://localhost:8001/viewer/1.2.826.0.1.3680043.8.1055.1.20111102150758591.92402465.76095170"
  if( url.indexOf('?')>0 ){
        url += `&user=${userId}`;
    }else{
        url += `?user=${userId}`;
    }
    const studyId='';
    url += `&study=${studyId}`;
    
    this.url = `http://${url}`;

    console.log('calling', this.url)

    return open.apply(this, arguments);

}

//  function sendReplacement(data) {
//     if(this.onreadystatechange) {
//         this._onreadystatechange = this.onreadystatechange;
//     }
//   /**
//    * PLACE HERE YOUR CODE WHEN REQUEST IS SENT  
//    */
//     this.onreadystatechange = onReadyStateChangeReplacement;


//   send.apply(this, arguments);
// }

// function onReadyStateChangeReplacement() {
//   /**
//    * PLACE HERE YOUR CODE FOR READYSTATECHANGE
//    */
//   console.log(this)

  
//   if(this._onreadystatechange) {
//     return this._onreadystatechange.apply(this, arguments);
//   }
// }

//window.XMLHttpRequest.prototype.open = openReplacement;
//window.XMLHttpRequest.prototype.send = sendReplacement;







const ohifViewerConfig = {
  segmentationConfig: {
    uploadSegmentationsUrl: `localhost:8001/resources/upload-dicom-seg`,
  },
  routerBasename: '',
  extensions: [],
  showStudyList: true,
  filterQueryParam: false,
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
const componentRenderedOrUpdatedCallback = function(a) {
    console.log('OHIF Viewer rendered/updated',a);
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








<style scoped lang="scss">

</style>