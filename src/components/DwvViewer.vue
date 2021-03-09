<template>
    
    <b-row class="h-100 w-100 m-0 p-1">
        <b-col cols="6" class="d-flex flex-column">
            <b-row class="flex-grow-1" align-content="center" align-h="center">
                
              
          
       
                
                
                <div ref="dwv" id="dwv" @mousedown="mouseDown" @mousewheel="scroll" class="w-100 h-100">
                    <b-progress v-if="loadProgress" :value="loadProgress" :max="100" show-progress animated></b-progress>

                    <div class="layerContainer" >
                       
                        <canvas
                        class="imageLayer"
                        @contextmenu.prevent="()=>false"
                        unselectable='on'
                        onselectstart='return false;'
                        >Only for HTML5 compatible browsers...</canvas>

                        

                        <div class="drawDiv"></div>
                    </div>

                    <div class="slider h-100">
                        <b-form-slider
                        :value="currentSlice"
                        @slide-start="0"
                        @slide-stop="totalSlices-1"
                        :orientation="'vertical'">
                        </b-form-slider>
                    </div>
                    
                </div>





            </b-row>
            <b-row class="flex-grow-1" align-content="center" align-h="center">
                
            </b-row>
        </b-col>

        <b-col cols="6" class="d-flex flex-column">
            <b-row class="flex-grow-1" align-content="center" align-h="center">
                
            </b-row>
            <b-row class="flex-grow-1" align-content="center" align-h="center">
                <div class="volume-3d"></div>
            </b-row>
        </b-col>

    </b-row>

   
</template>









<script>

    import { mapState } from 'vuex'

    import dwv from 'dwv'

    // get element
    dwv.gui.getElement = dwv.gui.base.getElement

    window.dwv = dwv

    export default {
        name: 'DwvViewer',
        components:{
            
        },
        props:{
            files: FileList
        },
        data () {
            return {
                dwvApp: null,
                totalSlices: 0,
                tools: {
                    Scroll: {},
                    ZoomAndPan: {},
                    WindowLevel: {},
                    Draw: {
                    options: ['Ruler'],
                    type: 'factory',
                    events: ['drawcreate', 'drawchange', 'drawmove', 'drawdelete']
                    }
                },
                toolNames: [],
                selectedTool: 'Select Tool',
                loadProgress: 0,
                dataLoaded: false,
                metaData: null,
                showDicomTags: false,
                dropboxClassName: 'dropBox',
                borderClassName: 'dropBoxBorder',
                hoverClassName: 'hover'
            }
        },
        computed: {
            ...mapState({
                windowWidth: state => state.app.width || window.innerWidth,
                windowHeight: state => state.app.height || window.innerHeight
            }),
            currentSlice(){
                if( this.dataLoaded && this.dwvApp && this.dwvApp.getViewController()){
                    return this.dwvApp.getViewController().getCurrentPosition().k
                }else{
                    return 0
                }
                
            }
            //     imageIds(){
            //         console.log(this.imageUrls)
            //     }
        },
        mounted() {
            dwv.env.check()
            // create app
            this.dwvApp = new dwv.App()
            // initialise app
            this.dwvApp.init({
                containerDivId: 'dwv',
                tools: this.tools
            })
            // handle load events
            // let nLoadItem = null
            // let nReceivedError = null
            // let nReceivedAbort = null
            this.dwvApp.addEventListener('loadstart', (/*event*/) => {
            // reset flags
            this.dataLoaded = false
            // nLoadItem = 0
            // nReceivedError = 0
            // nReceivedAbort = 0
            // hide drop box
            //this.showDropbox(false)
            })
            this.dwvApp.addEventListener('loadprogress', event => {
                this.loadProgress = event.loaded
            })
            this.dwvApp.addEventListener('load', async (event) => {
              
                // set dicom tags
                this.metaData = dwv.utils.objectToArray( await this.dwvApp.getMetaData())
               
                // set the selected tool
                this.toolNames = []
                for (const key in this.tools) {
                    if ((key === 'Scroll' && this.dwvApp.canScroll()) ||
                    (key === 'WindowLevel' && this.dwvApp.canWindowLevel()) ||
                    (key !== 'Scroll' && key !== 'WindowLevel')) {
                        this.toolNames.push(key)
                    }
                }
   //console.log(this.toolNames, this.dwvApp.canScroll(), this.dwvApp.canWindowLevel())
               
                this.dwvApp.setTool("ZoomAndPan");
window.app= this.dwvApp

                console.log(this.dwvApp.getImage())
                this.totalSlices = this.dwvApp.getImage().getGeometry().getSize().getNumberOfSlices()
               
 
                //this.onChangeTool(this.toolNames[0])
                // set data loaded flag
                this.dataLoaded = true
            })
            this.dwvApp.addEventListener('loadend', (/*event*/) => {
                this.loadProgress = 0
                // if (nReceivedError) {
                //     this.loadProgress = 0
                //     alert('Received errors during load. Check log for details.')
                //     // show drop box if nothing has been loaded
                //     if (!nLoadItem) {
                //         this.showDropbox(true)
                //     }
                // }
                // if (nReceivedAbort) {
                //     this.loadProgress = 0
                //     alert('Load was aborted.')
                //     this.showDropbox(true)
                // }
            })
            // this.dwvApp.addEventListener('loaditem', (/*event*/) => {
            //      ++nLoadItem
            // })
            // this.dwvApp.addEventListener('error', (/*event*/) => {
            //     // console.error(event)
            //     ++nReceivedError
            // })
            // this.dwvApp.addEventListener('abort', (/*event*/) => {
            //     ++nReceivedAbort
            // })
            // handle key events
            this.dwvApp.addEventListener('keydown', event => {
                this.dwvApp.defaultOnKeydown(event)
            })
            // handle window resize
            //window.addEventListener('resize', this.dwvApp.onResize)
            // setup drop box
            //this.setupDropbox()
            // possible load from location
          
            //dwv.utils.loadFromUri(window.location.href, this.dwvApp)
        },
        beforeDestroy () {
        },
        watch:{
            files: function (newVal, oldVal) {
                console.log('new image', newVal)
                this.loadImage(newVal)
            },
            windowWidth(newValue, oldValue) {
                this.dwvApp.fitToSize({width:newValue, height:this.windowHeight})
                // this.handleResize({
                //     width: newValue,
                //     height: this.windowHeight
                // })
            },
            windowHeight(newValue, oldValue) {
                this.dwvApp.fitToSize({width:this.windowWidth, height:newValue})
            
                // this.handleResize({
                //     width: this.windowWidth,
                //     height: newValue
                // })
            },
        },
        methods:{
            mouseDown(e){
               
            },
            scroll(e){
              const viewController = this.dwvApp.getViewController()
              
              if(e.ctrlKey){
                this.dwvApp.setTool('ZoomAndPan')
                console.log(e)
                var step = e.wheelDelta / 1200;
                this.dwvApp.stepZoom(step, e.x, e.y);
              
              }else{
                //this.dwvApp.setTool('Scroll')
                //let currentPosition = this.dwvApp.getViewController().getCurrentPosition();
                
                if(e.deltaY > 0 ){
                   viewController.incrementSliceNb()
                }else if(e.deltaY<0 ){
                    viewController.decrementSliceNb()
                }
                // this.dwvApp.getViewController().setCurrentPosition(currentPosition)
              }

              
          },
            loadImage(files, dimension) {
                this.dwvApp.loadFiles(files)
            },
            onChangeTool: function (tool) {
                this.selectedTool = tool
                this.dwvApp.setTool(tool)
                if (tool === 'Draw') {
                    this.onChangeShape(this.tools.Draw.options[0])
                }
            },
            onChangeShape: function (shape) {
                if (this.dwvApp && this.selectedTool === 'Draw') {
                    this.dwvApp.setDrawShape(shape)
                }
            },
            onReset: function () {
                this.dwvApp.resetDisplay()
            },
            setupDropbox() {
                // start listening to drag events on the layer container
                const layerContainer = this.dwvApp.getElement('layerContainer')
                if (layerContainer) {
                    // show drop box
                    //this.showDropbox(true)
                    // start listening to drag events on the layer container
                    // layerContainer.addEventListener('dragover', this.onDragOver)
                    // layerContainer.addEventListener('dragleave', this.onDragLeave)
                    // layerContainer.addEventListener('drop', this.onDrop)
                }
            },
            // onDragOver: function (event) {
            //     // prevent default handling
            //     event.stopPropagation()
            //     event.preventDefault()
            //     // update box border
            //     const box = this.dwvApp.getElement(this.borderClassName)
            //     if (box && box.className.indexOf(this.hoverClassName) === -1) {
            //         box.className += ' ' + this.hoverClassName
            //     }
            // },
            // onDragLeave: function (event) {
            //     // prevent default handling
            //     event.stopPropagation()
            //     event.preventDefault()
            //     // update box class
            //     const box = this.dwvApp.getElement(this.borderClassName + ' hover')
            //     if (box && box.className.indexOf(this.hoverClassName) !== -1) {
            //         box.className = box.className.replace(' ' + this.hoverClassName, '')
            //     }
            // },
            // showDropbox: function (show) {
            //     const box = this.dwvApp.getElement(this.dropboxClassName)
            //     if (box) {
            //         if (show) {
            //         // reset css class
            //         box.className = this.dropboxClassName + ' ' + this.borderClassName
            //         // check content
            //         if (box.innerHTML === '') {
            //             box.innerHTML = 'Drag and drop data here.'
            //         }
            //         const size = this.dwvApp.getLayerContainerSize()
            //         // set the initial drop box size
            //         const dropBoxSize = 2 * size.height / 3
            //         box.setAttribute(
            //             'style',
            //             'width:' + dropBoxSize + 'px;height:' + dropBoxSize + 'px')
            //         } else {
            //         // remove border css class
            //         box.className = this.dropboxClassName
            //         // remove content
            //         box.innerHTML = ''
            //         // make not visible
            //         box.setAttribute(
            //             'style',
            //             'visible:false;')
            //         }
            //     }
            // },
            // onDrop: function (event) {
                
            //     // prevent default handling
            //     event.stopPropagation()
            //     event.preventDefault()
            //     // load files
            //     this.dwvApp.loadFiles(event.dataTransfer.files)
            // }
          
        }
    }

</script>





<style scoped lang="scss">
    .viewports{
        padding-bottom:75px;
    }
    #loadProgress {
        font-size: 20px;
        width: 100%;
        text-align: left;
        margin-left: 15px;
        padding:10px;
    }
</style>
