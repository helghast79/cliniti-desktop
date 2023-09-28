<template>
<div>
    
    <b-nav-item-dropdown right class="p-0 mr-0 ml-2 no-caret-drop menu-item-with-text">

        <template v-slot:button-content>
            <em>
                <i class="fas fa-save"></i>
            <br class="collapse-gone">
            </em>
            <span class="item-title">File</span>
        </template>



        <b-dropdown-item :disabled="!imageLoaded" @click="saveSegmentationFile">
            <div class="mb-1">
                <div  class="form-inline">
                    <span class="on-state d-flex align-items-center">
                        <div><i class="fas fa-save"></i></div>
                        <label title="Save Segmentation" class="ml-3">Save Segmentation</label>
                    </span>
                </div>
            </div>
      </b-dropdown-item>


        <div role="separator" class="dropdown-divider"></div>

    
        <b-dropdown-item class="text-center" disabled> Dicom <i class="fas fa-arrow-right small-icon"></i> Nifti</b-dropdown-item>

        <b-dropdown-item  v-b-modal.convert-modal >
            <div class="mb-1">
                <div  class="form-inline">
                    <span class="on-state d-flex align-items-center">
                        <div><i class="fas fa-folder"></i></div>
                        <label title="Convert all files in folder" class="ml-3">Convert folder</label>
                    </span>
                </div>
            </div>
        </b-dropdown-item>

        <!-- <b-dropdown-item  @click="convertFiles">
            <div class="mb-1">
                <div  class="form-inline">
                    <span class="on-state d-flex align-items-center">
                        <div><i class="fas fa-file-import"></i></div>
                        <label title="Select individual files to convert" class="ml-3">convert files</label>
                    </span>
                </div>
            </div>
        </b-dropdown-item> -->
        
        <div role="separator" class="dropdown-divider"></div>


    </b-nav-item-dropdown> 


    <b-modal
      id="convert-modal"
      title="Dicom -> Nifti Converter"
      scrollable
      centered
      hide-backdrop
      :header-bg-variant="'dark'"
      :header-text-variant="'light'"
      :body-bg-variant="'dark'"
      :body-text-variant="'light'"
      :footer-bg-variant="'dark'"
      :footer-text-variant="'light'"
      :hide-footer="false"
      size="xl"
      >
      <template #modal-header="{ close }">
          <h5 class="title">Dicom -> Nifti Converter</h5>
          <b-button size="sm" class="modal-close-btn" text-decoration-none variant="outline-dark" @click="close()">
              &times;
          </b-button>
      </template>
      
      
      <div class="content">

        <b-container fluid>
            
            <b-row class="p-2">
                <b-input-group>
                    <template #prepend>
                        <b-input-group-text class="transparent" @click="chooseSourceFolder">Dicom files source</b-input-group-text>
                    </template>
                    <b-form-input disabled v-model="sourceFolder" class="h-100"></b-form-input>
                    <template #append>
                        <b-button class="m-0" variant="outline-light" @click="chooseSourceFolder"><i class="fas fa-folder-open"></i></b-button>
                    </template>
                </b-input-group>
            </b-row>

            <b-row class="p-2">
                <b-input-group>
                    <template #prepend>
                        <b-input-group-text class="transparent" @click="chooseDestinationFolder">Nifti files destination</b-input-group-text>
                    </template>
                    <b-form-input disabled v-model="destinationFolder" class="h-100"></b-form-input>
                    <b-input-group-append>
                        <b-button class="m-0" variant="outline-light" @click="chooseDestinationFolder"><i class="fas fa-folder-open"></i></b-button>
                    </b-input-group-append>
                </b-input-group>
            </b-row>

            <b-row class="p-2 my-2">
                <label><strong>Options</strong></label>
            </b-row>

            <b-row>
                
                <b-col>
                   <div @click="optionsIgnoreLocalizerOnOff">
     
                        <div class="mb-1">
                            <div  class="form-inline">
                                <span class="on-state d-flex align-items-center">
                                    <div v-show="ignoreLocalizer" class="options-toggle-icon"><i class="fas fa-toggle-on"></i></div>
                                    <div v-show="!ignoreLocalizer" class="options-toggle-icon"><i class="fas fa-toggle-off"></i></div>
                                    <label title="ignore derived, localizer and 2D images" class="ml-2">Ignore derived, localizer and 2D images</label>
                                </span>
                                
                            </div>
                        </div>
                        <input class="pointerCursor inactive" type="checkbox" v-model="ignoreLocalizer">
                    
                    </div>
                </b-col>
                <b-col>
                    <div @click="optionsGzCompressOnOff">
     
                        <div class="mb-1">
                            <div  class="form-inline">
                                <span class="on-state d-flex align-items-center">
                                    <div v-show="gzCompress" class="options-toggle-icon"><i class="fas fa-toggle-on"></i></div>
                                    <div v-show="!gzCompress" class="options-toggle-icon"><i class="fas fa-toggle-off"></i></div>
                                    <label title="gz compress images" class="ml-2">gz compress images</label>
                                </span>
                                
                            </div>
                        </div>
                        <input class="pointerCursor inactive" type="checkbox" v-model="gzCompress">
                    
                    </div>
                </b-col>
            
            </b-row>

           
        </b-container>

      </div>


        <template #modal-footer>
            <div v-if="!convertProgressVisible" class="w-100 text-right">
                <b-button :disabled="(!sourceFolder || !destinationFolder)" @click="convertAllFolderDicomFiles">Convert</b-button>
            </div>
            <div v-if="convertProgressVisible" class="w-100">
                <b-progress :value="convertProgress" :max="100" show-progress animated></b-progress>
            </div>
        </template>


        
           
       
    </b-modal>


</div>
</template>












<script>
    
    const {remote, ipcRenderer} = require('electron'),
    dialog = remote.dialog,
    WIN = remote.getCurrentWindow(),
    fs = require('fs'),
    pako = require('pako');
   
// dcm2nixx Options :
//   -1..-9 : gz compression level (1=fastest..9=smallest, default 6)
//   -a : adjacent DICOMs (images from same series always in same folder) for faster conversion (n/y, default n)
//   -b : BIDS sidecar (y/n/o [o=only: no NIfTI], default y)
//    -ba : anonymize BIDS (y/n, default y)
//   -c : comment stored in NIfTI aux_file (provide up to 24 characters e.g. '-c first_visit')
//   -d : directory search depth. Convert DICOMs in sub-folders of in_folder? (0..9, default 5)
//   -e : export as NRRD instead of NIfTI (y/n, default n)
//   -f : filename (%a=antenna (coil) name, %b=basename, %c=comments, %d=description, %e=echo number, %f=folder name, %i=ID of patient, %j=seriesInstanceUID, %k=studyInstanceUID, %m=manufacturer, %n=name of patient, %o=mediaObjectInstanceUID, %p=protocol, %r=instance number, %s=series number, %t=time, %u=acquisition number, %v=vendor, %x=study ID; %z=sequence name; default '%f_%p_%t_%s')
//   -g : generate defaults file (y/n/o/i [o=only: reset and write defaults; i=ignore: reset defaults], default n)
//   -h : show help
//   -i : ignore derived, localizer and 2D images (y/n, default n)
//   -l : losslessly scale 16-bit integers to use dynamic range (y/n/o [yes=scale, no=no, but uint16->int16, o=original], default n)
//   -m : merge 2D slices from same series regardless of echo, exposure, etc. (n/y or 0/1/2, default 2) [no, yes, auto]
//   -n : only convert this series CRC number - can be used up to 16 times (default convert all)
//   -o : output directory (omit to save to input folder)
//   -p : Philips precise float (not display) scaling (y/n, default y)
//   -r : rename instead of convert DICOMs (y/n, default n)
//   -s : single file mode, do not convert other images in folder (y/n, default n)
//   -t : text notes includes private patient details (y/n, default n)
//   -u : up-to-date check
//   -v : verbose (n/y or 0/1/2, default 0) [no, yes, logorrheic]
//   -w : write behavior for name conflicts (0,1,2, default 2: 0=skip duplicates, 1=overwrite, 2=add suffix)
//   -x : crop 3D acquisitions (y/n/i, default n, use 'i'gnore to neither crop nor rotate 3D acquistions)
//   -z : gz compress images (y/o/i/n/3, default n) [y=pigz, o=optimal pigz, i=internal:miniz, n=no, 3=no,3D]
//   --big-endian : byte order (y/n/o, default o) [y=big-end, n=little-end, o=optimal/native]
//   --progress : Slicer format progress information (y/n, default n)
//   --terse : omit filename post-fixes (can cause overwrites)
//   --version : report version
//   --xml : Slicer format features

    
  export default {
    name: 'NavDropdownNiftiFile',
    data: () => ({
        convertProgress: 0,
        convertProgressVisible: false,
        sourceFolder: '/Users/helghast/Pictures/Medical Samples/Dr. Celso/TARDE__FCA__CASO_10__',
        destinationFolder: '/Users/helghast/Pictures/Medical Samples/niftis/test',
        ignoreLocalizer: false,
        gzCompress: false,
    }),
    methods: {
        optionsGzCompressOnOff(){
            this.gzCompress = !this.gzCompress
        },
        optionsIgnoreLocalizerOnOff(){
            this.ignoreLocalizer = !this.ignoreLocalizer
        },
        async chooseSourceFolder(){
            let folderToConvert = dialog.showOpenDialogSync({title: 'Select folder with Dicom series to convert', properties: ['openDirectory'] })

            if(folderToConvert){
                this.sourceFolder = folderToConvert[0]
            }
        },
        async chooseDestinationFolder(){
            let folderToConvert = dialog.showOpenDialogSync({title: 'Select Destination for the nifti files', properties: ['openDirectory'] })

            if(folderToConvert){
                this.destinationFolder = folderToConvert[0]
            }
        },
        async convertAllFolderDicomFiles(){
            const self = this
            this.convertProgressVisible = true
            this.convertProgress = 0

            const options = {
                ignoreLocalizer: this.ignoreLocalizer,
                gzCompress: this.gzCompress
            }
            const error = await ipcRenderer.invoke('convertFolderToNifti', this.sourceFolder, this.destinationFolder, options)

            if(error){
                console.log('error: ', error)
                return;
            }
            // let folderToConvert = dialog.showOpenDialogSync({title: 'Select folder with Dicom series to convert', properties: ['openDirectory'] })

            // if(folderToConvert){
            //     ipcRenderer.invoke('convertFolderToNifti', folderToConvert).then(response=>{
            //         console.log(response)
            //     })
            // }

            ipcRenderer.on('convertProgress', (event, msg) => {
               let match = msg.match(/Progress: (\d{1}\.?\d{0,2})/ig)
               //sometimes several "Progress: xx" are included in same response event
               //regex global flag dosen't capture groups so aditional regex is necessary to get the value
               if( match){
                   //we know that the regex will match because it matched before
                   for(let i=0; i< match.length; i++){
                       const progress = parseFloat( match[i].match(/Progress: (\d{1}\.?\d{0,2})/i)[1] ) * 100
                       if(progress === 0){
                           self.convertProgressVisible = true
                       }
                       if(progress === 100){
                           //close modal
                           self.convertProgressVisible = false
                            self.convertProgress = 0
                            this.$bvModal.hide('convert-modal');
                            dialog.showMessageBox(WIN, { type:'info', title: 'Done', message:  'Dicom convertion completed'})
                       }
                       self.convertProgress = progress
                   }
                   
               }
            })
          

        },
        async convertFiles(){
            let filesToConvert = dialog.showOpenDialogSync({title: 'Select files to convert', properties: ['openFile', 'multiSelections'] })

            if(filesToConvert){
                ipcRenderer.invoke('convertFilesToNifti', filesToConvert).then(response=>{
                    console.log(response)
                })
            }
        },
        async saveSegmentationFile(){
            //necessary because even with disable prop the function runs on click
            if(!this.imageLoaded) return;
            //set default file path for a new segmentation file to be saved in same location as source
            let defaultPath = `${thectx.filePath}${thectx.fileName}_segmentation.nii.gz`
            //if segmentation file was opened add the same name so it can be overwriten
            if(thectx.fileIsSeg){
                defaultPath = `${thectx.filePath}${thectx.fileFullName}`
            }

            for (var p=0; p<window.thectx.segData.length; p++) {
                window.thectx.maskData[p] = window.thectx.segData[p];
            }
            window.thectx.maskImage = window.thectx.maskData.buffer;

            // const data = [
            //     new Uint8Array(window.temp_nii_header,0,window.temp_nii_header.length),
            //     new Uint8Array(window.thectx.maskImage,0,window.thectx.maskImage.length)
            // ];
            function concatenateArrayBuffers(buffer1, buffer2) {
                const view1 = new Uint8Array(buffer1);
                const view2 = new Uint8Array(buffer2);
                const combinedLength = view1.length + view2.length;
                const combinedArray = new Uint8Array(combinedLength);
                combinedArray.set(view1, 0); // Copy data from buffer1
                combinedArray.set(view2, view1.length); // Copy data from buffer2
                return combinedArray.buffer; // Return the combined ArrayBuffer
            }

            
            const concatenatedData = concatenateArrayBuffers(window.temp_nii_header, window.thectx.maskImage)
            const gzipped = pako.gzip(concatenatedData)
            //const file = new Blob(data);
            const file = new Blob([gzipped], { type: 'application/octet-stream' });

            //show native save dialog
            let {canceled, filePath} = await dialog.showSaveDialog(WIN,{title: 'Save segmentation', defaultPath: defaultPath }) 
            
            if( !canceled && filePath !== "" ){
                
                var reader = new FileReader()

                reader.onload = function(){
                    var buffer = new Buffer.from(reader.result)
                    
                    fs.writeFile(filePath, buffer, {}, (err, res) => {
                        if(err){
                            console.error(err)
                            return
                        }
                        console.log('nifti saved')
                    })
                }

                reader.readAsArrayBuffer(file)
            
            }

            return;
        }
    },
    computed: {
      imageLoaded() {
          return this.$store.state.app.imageLoaded;
      }
    }
  }
</script>







<style scoped lang="scss">
  .item-title{
    font-size: 16px;
    margin-left: 15px;
  }
  .collapse-gone{
    display:none;
  }

  @media (min-width: 576px){
    .dropdown-item-with-text a{
      text-overflow: ellipsis;
      overflow-x: hidden;
      max-width: 110px;
    }
    .item-title{
      font-size: 13px;
      margin-left: 0;
    }
    .collapse-gone{
      display: block;
    }
  }
    svg.small-icon{
        width: 0.65em !important;
        padding-top: 2px;
        margin: 0 5px;
  }
  .transparent{
      background-color: transparent;
      color:white;
  }
  .options-toggle-icon{
      font-size: 24px;
  }
</style>
