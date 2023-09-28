//document.getElementById('file').addEventListener('change', handleFileSelect, false);



//const sourcePaths = []

function loadNiftiFile(fullPath){
    //for testing stuff with vtk
    //sourcePaths.push(`/viewer/nifti-file-stream-itk/?filepath=${encodeURIComponent(fullPath)}`)
   
    let xhrParams = `filepath=${encodeURIComponent(fullPath)}`;

    var xhr = new XMLHttpRequest();

    xhr.open('post', '/viewer/nifti-file-stream/', true);
    xhr.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");
    xhr.responseType = 'arraybuffer'; //blob

    xhr.onload = function(e) {
        handleFileStream(xhr.response);
    };

    xhr.send(xhrParams);
}




function readNiiFile(file, knownMask=false) {
  
    var blob = makeSlice(file, 0, file.size);
    var reader = new FileReader();
    reader.onloadend = function (evt) {
        if (evt.target.readyState === FileReader.DONE) {

            try{
                //if this is a segmentation file then thectx.fileName is already defined
                thectx.fileIsSeg = typeof thectx.fileName !== 'undefined'
                thectx.fileName = file.name.split('.nii')[0]
                thectx.fileFullName = file.name
                thectx.filePath = file.path.split(file.name)[0]
            }
            catch{
                thectx.fileIsSeg = typeof thectx.fileName !== 'undefined'
                thectx.fileName = file.name
                thectx.fileFullName = file.name
                thectx.filePath = file.path.split(file.name)[0]
            }

            // let inputFileName = document.getElementById("inputFileName")
            // inputFileName.value = thectx.fileName
            
            if (nifti.isCompressed(evt.target.result)) {
                
                var decompressedData = nifti.decompress(evt.target.result);

            }
            else{
                var decompressedData = evt.target.result
            }

            //if not first load, then will check if the same kind of nifti
            if(temp_nii_header!=undefined){
                
                //load mask starts here
                var possibleMask = checkIfPossibleMask(decompressedData)
                if (possibleMask){
                    //locate the segmentation info from database (saved in segList array)
                    const loadedSeg = false; //segList.find(s => s.fileName === segFileName)

                    //clear all mask layers
                    $('#seg-layers-div .seg-layers').detach()
                    checkBoxValueCounter = 1
                    checkBoxOldNumber = 1

                    let maskNumbersAdded = [] //keep track of the masks laready added


                    for (var p=0; p<possibleMask.length; p+=1){
                        //set mask value
                        thectx.segData[p] = possibleMask[p]
                        //add mask layer in panel if not created yet (maskNumberAdded array keeps track of the layers added)
                        if ( !maskNumbersAdded.includes(thectx.segData[p]) && thectx.segData[p]>0){
                            
                            if(loadedSeg){
                                const thisMask = loadedSeg.segMap.find( sm => sm.maskNumber === thectx.segData[p])
                                
                                if(thisMask){
                                    let segCodes = [thisMask.segType, thisMask.segSubtype, thisMask.segModifier]
                                    addSegmentationLayer(segCodes, thisMask.maskNumber, thisMask.maskColor);
                                }else{
                                    addSegmentationLayer();
                                }
                            }else{
                                //could not load the seg info so just show the mask
                                addSegmentationLayer();
                            } 
                            maskNumbersAdded.push(thectx.segData[p])
                        }
                    }

                    drawCanvas(thectx)
                
                } else {
                    readNIFTI(file.name, decompressedData)
                }
                
            }
            else{
                readNIFTI(file.name, decompressedData);
            }
            


            //if no layer has been added (no seg loaded) add 1 mask so user can draw some seg and it's associated with the mask
            if(checkBoxValueCounter === 1){
                addSegmentationLayer(0,1,hexVal = "#004B87");     
            }
            //select first layer
            unlockLabel(1)
            activateOtherLabelDiv(1)

            //trigger the ctxReady event so we can do things after the image is loaded ( event handler is in nifti-viewer.js )
            var event = new CustomEvent('ctxReady', { 'detail': thectx });
            document.dispatchEvent(event);
        
            var event2 = new CustomEvent('image-loaded', { 'isLoaded': true });
            document.dispatchEvent(event2);

        }
    };
    reader.readAsArrayBuffer(blob);
}



function handleFileStream(arrayBuffer){
    
    // if( !fileName ) {
    //     fileName = 'unknown'
    // }
    // thectx.fileName = fileName

    thectx.fileIsSeg = typeof thectx.fileName !== 'undefined'
    thectx.fileName = fileName
    thectx.fileFullName = fileName
    thectx.filePath = filePath



    if (nifti.isCompressed(arrayBuffer)) {
        var decompressedData = nifti.decompress(arrayBuffer);
    }
    else{
        var decompressedData = arrayBuffer
    }

    //if not first load, then will check if the same kind of nifti
    if(temp_nii_header!=undefined){
      
        //load mask starts here
        var possibleMask = checkIfPossibleMask(decompressedData)
        if (possibleMask){
            //locate the segmentation info from database (saved in segList array)
            const loadedSeg = false;//segList.find(s => s.fileName === segFileName)

            //clear all mask layers
            $('#seg-layers-div .seg-layers').detach()
            checkBoxValueCounter = 1
            checkBoxOldNumber = 1

            let maskNumbersAdded = [] //keep track of the masks laready added

            for (var p=0; p<possibleMask.length; p+=1){
                //set mask value
                thectx.segData[p] = possibleMask[p]
                //add mask layer in panel if not created yet (maskNumberAdded array keeps track of the layers added)
                if ( !maskNumbersAdded.includes(thectx.segData[p]) && thectx.segData[p]>0){
                    
                    if(loadedSeg){
                        const thisMask = loadedSeg.segMap.find( sm => sm.maskNumber === thectx.segData[p])
                        
                        if(thisMask){
                            let segCodes = [thisMask.segType, thisMask.segSubtype, thisMask.segModifier]
                            addSegmentationLayer(segCodes, thisMask.maskNumber, thisMask.maskColor);
                        }else{
                            addSegmentationLayer();
                        }
                    }else{
                        //could not load the seg info so just show the mask
                        addSegmentationLayer();
                    } 
                    maskNumbersAdded.push(thectx.segData[p])
                }
            }

            drawCanvas(thectx)
        
        } else {
            readNIFTI(fileName, decompressedData)
        }
    
    } else {
        readNIFTI(fileName, decompressedData);
    }

    //if no layer has been added (no seg loaded) add 1 mask so user can draw some seg and it's associated with the mask
    if(checkBoxValueCounter === 1){
        addSegmentationLayer(0,1,hexVal = "#004B87");     
    }
    //select first layer
    unlockLabel(1)
    activateOtherLabelDiv(1)

    //trigger the ctxReady event so we can do things after the image is loaded ( event handler is in nifti-viewer.js )
    var event = new CustomEvent('ctxReady', { 'detail': thectx });
    document.dispatchEvent(event);


    var event2 = new CustomEvent('image-loaded', { 'isLoaded': true });
    document.dispatchEvent(event2);
}






function checkIfPossibleMask(data){
    // if same header as loaded file + values 0-255, then returns 
    // array with data. It needs to then be put into segData
    try{
        if (nifti.isCompressed(data)) {
            var data = nifti.decompress(data);
        } 
        
        var sameAsLoaded = equal(temp_nii_header, data.slice(0,352))
        if (sameAsLoaded){

            var niftiHeader = niftiHeader = nifti.readHeader(data);
            var niftiImage = nifti.readImage(niftiHeader, data)

            if (niftiHeader.datatypeCode === nifti.NIFTI1.TYPE_UINT8) {
                var maskData = new Uint8Array(niftiImage);
            } else if (niftiHeader.datatypeCode === nifti.NIFTI1.TYPE_INT16) {
                var maskData = new Int16Array(niftiImage);
            } else if (niftiHeader.datatypeCode === nifti.NIFTI1.TYPE_INT32) {
                var maskData = new Int32Array(niftiImage);
            } else if (niftiHeader.datatypeCode === nifti.NIFTI1.TYPE_FLOAT32) {
                var maskData = new Float32Array(niftiImage);
            } else if (niftiHeader.datatypeCode === nifti.NIFTI1.TYPE_FLOAT64) {
                var maskData = new Float64Array(niftiImage);
            } else if (niftiHeader.datatypeCode === nifti.NIFTI1.TYPE_INT8) {
                var maskData = new Int8Array(niftiImage);
            } else if (niftiHeader.datatypeCode === nifti.NIFTI1.TYPE_UINT16) {
                var maskData = new Uint16Array(niftiImage);
            } else if (niftiHeader.datatypeCode === nifti.NIFTI1.TYPE_UINT32) {
                var maskData = new Uint32Array(niftiImage);
            } else {
                console.log("initTypedData: Error unknown header type");
                console.log(niftiHeader.datatypeCode);
                return;
            }

            for (p=0; p<maskData.length; p+=1){
                if (maskData[p]>255 || maskData[p]<0){
                    console.log("same form as loaded, but vals outside mask expected")
                    return false
                }
            }

            return(maskData)
        }
        else{
            return false
        }
        function equal (buf1, buf2){
            //checks header info only where size info is (I think)
            if (buf1.byteLength != buf2.byteLength) return false;
            var dv1 = new Int16Array(buf1);
            var dv2 = new Int16Array(buf2);
            for (var i = 20 ; i != 24 ; i++)
            {
                if (dv1[i] != dv2[i]) return false;
            }
            return true;
        }
    }catch{return false}
}

function makeSlice(file, start, length) {
    var fileType = (typeof File);
    if (fileType === 'undefined') {
        return function () {};
    }
    if (File.prototype.slice) {
        return file.slice(start, start + length);
    }
    if (File.prototype.mozSlice) {
        return file.mozSlice(start, length);
    }
    if (File.prototype.webkitSlice) {
        return file.webkitSlice(start, length);
    }
    return null;
}

function readNIFTI(name, data, dicom=false) {

    var canvas = document.getElementById('bg_canvas');
    var slider = document.getElementById('myRange');
    var niftiHeader ={}; 
    var niftiImage = {};
    var slices
    
    if (!dicom){
        // parse nifti
/*         if (nifti.isCompressed(data)) {
            data = nifti.decompress(data);
        } */
        if (nifti.isNIFTI(data)) {
            niftiHeader = nifti.readHeader(data);
            niftiImage = nifti.readImage(niftiHeader, data);
            temp_nii_header = data.slice(0,352);
        }

        slices = niftiHeader.dims[3];
    }
    else{
        slices = loadedDicom.images.length
    }

    slider.max = parseInt(slices - 1);
    slider.value = parseInt(slices - 1);//parseInt( thectx.niftiHeader.slice_start);// parseInt(slices / 2); //miguel: changed to the first slice (or last..)

    // Set up the context
    thectx.slider = slider;
    thectx.canvas = canvas;
    thectx.niftiHeader = niftiHeader;
    thectx.niftiImage = niftiImage;

    if (dicom){
        var pixSp = loadedDicom.images[0].getPixelSpacing()
        var slThk = loadedDicom.images[0].getSliceThickness()
        var slGap = loadedDicom.images[0].getSliceGap()
        if ((slGap>0)&&(slGap>slThk)){
            slThk = slGap;
        }
        thectx.rows = loadedDicom.images[0].getRows();
        thectx.cols = loadedDicom.images[0].getCols();

        thectx.niftiHeader.pixDims = [0, pixSp[0],pixSp[1], slThk]
        thectx.niftiHeader.dims = [0, thectx.rows, thectx.cols]
    }
    else{
        thectx.rows = thectx.niftiHeader.dims[2];
        thectx.cols = thectx.niftiHeader.dims[1];

        if (!hasLoadedNifti){
            
            // let aff0 = thectx.niftiHeader.affine[0].map(a=>parseFloat(a))
            // let aff1 = thectx.niftiHeader.affine[1].map(a=>parseFloat(a))
            // let aff2 = thectx.niftiHeader.affine[2].map(a=>parseFloat(a))
            // aff0.pop()
            // aff1.pop()
            // aff2.pop()
            // const M = mathjs.matrix([aff0,aff1,aff2])
            // console.log(M._data)

            // const lup = mathjs.lup(M)
            // const U = lup.U._data
            // console.log(lup)

            // if(U[0][0] > 0){
            //     mirrorActivated = true
            // }

            // if(U[1][1] > 0){
            //     mirrorVerticalActivated = true
            // }



            let affine00 = thectx.niftiHeader.affine[0][0]
            let affine11 = thectx.niftiHeader.affine[1][1]

            if(affine11 > 0){
                mirrorVerticalActivated = true
            }

            if(affine00 > 0){
                mirrorActivated = true
            }

/*
            if (affine00>0 && affine11>0){
                //mirror horizontal and vertically
                mirrorActivated = true
                mirrorVerticalActivated = true

                // upside down and left/right, but rotation gives left/right
                // rotationCSS = 180
                // mirrorActivated = false
                // changeCSSTransform()
            }
            else if (affine00>0 && affine11==0){ //else if (affine00>0 && !affine11>0){
                //mirror horizontal
                mirrorActivated = false
                mirrorVerticalActivated = true

                // rotationCSS = 180
                // mirrorActivated = true
                // changeCSSTransform()
            }
            else if (affine00==0 && affine11>0){ //else if (!affine00>0 && affine11>0){
                //mirror vertically
                mirrorActivated = true
                mirrorVerticalActivated = false

                // rotationCSS = 0
                // mirrorActivated = true
                // changeCSSTransform()
            }
            else{ //else if (!affine00>0 && !affine11>0){
                //ok
                mirrorActivated = false
                mirrorVerticalActivated = false

                // rotationCSS = 0
                // mirrorActivated = false
                // changeCSSTransform()
            }
           */
            //mirrorActivated = false
            //mirrorVerticalActivated = false

            //keep startup conditions
            initialMirrorHorizontal = mirrorActivated
            initialMirrorVertical = mirrorVerticalActivated
            changeCSSTransform()
        }



    }
    thectx.sliceSize = thectx.rows*thectx.cols
    thectx.emptyImageData = uns_ctx.createImageData(thectx.cols, thectx.rows)

    //thectx = ctx; // export the context (ugly)

    document.getElementById("UnseenCanvasThr").height = thectx.rows
    document.getElementById("UnseenCanvasThr").width = thectx.cols
    document.getElementById("UnseenCanvas").height = thectx.rows
    document.getElementById("UnseenCanvas").width = thectx.cols
    document.getElementById("UnseenCanvasMask").height = thectx.rows
    document.getElementById("UnseenCanvasMask").width = thectx.cols
    document.getElementById("UnseenCanvasVis").height = thectx.rows
    document.getElementById("UnseenCanvasVis").width = thectx.cols
    document.getElementById("bg_canvas").height = thectx.rows
    document.getElementById("bg_canvas").width = thectx.cols
    document.getElementById("pr_canvas").height = thectx.rows
    document.getElementById("pr_canvas").width = thectx.cols
    document.getElementById("vis_canvas").height = thectx.rows
    document.getElementById("vis_canvas").width = thectx.cols

    fitToScreen()
    
    initTypedData(thectx, dicom=dicom);

    slider.oninput = function() { requestAnimationFrame(simpleDrawCanvas); };

    requestAnimationFrame(simpleDrawCanvas);
}



function exportPixelDataToFile(){
    const textToSave = JSON.stringify(thectx.typedData)

    const hiddenElement = document.createElement('a');

    hiddenElement.href = 'data:attachment/text,' + encodeURI(textToSave);
    hiddenElement.target = '_blank';
    hiddenElement.download = 'myFile.txt';
    hiddenElement.click();
}





function initTypedData(ctx, dicom=false) {
    var niftiHeader = ctx.niftiHeader;
    var niftiImage = ctx.niftiImage;
    //window.originalNiftiImage = niftiImage
    // convert raw data to typed array based on nifti datatype
    var typedData; // Image data
    var maskData;  // Mask data

    if (!dicom){
        if (niftiHeader.datatypeCode === nifti.NIFTI1.TYPE_UINT8) {
            typedData = new Uint8Array(niftiImage);
            maskData = new Uint8Array(typedData.length).fill(0);
        } else if (niftiHeader.datatypeCode === nifti.NIFTI1.TYPE_INT16) {
            typedData = new Int16Array(niftiImage);
            maskData = new Int16Array(typedData.length).fill(0);
        } else if (niftiHeader.datatypeCode === nifti.NIFTI1.TYPE_INT32) {
            typedData = new Int32Array(niftiImage);
            maskData = new Int32Array(typedData.length).fill(0);
        } else if (niftiHeader.datatypeCode === nifti.NIFTI1.TYPE_FLOAT32) {
            typedData = new Float32Array(niftiImage);
            maskData = new Float32Array(typedData.length).fill(0);
        } else if (niftiHeader.datatypeCode === nifti.NIFTI1.TYPE_FLOAT64) {
            typedData = new Float64Array(niftiImage);
            maskData = new Float64Array(typedData.length).fill(0);
        } else if (niftiHeader.datatypeCode === nifti.NIFTI1.TYPE_INT8) {
            typedData = new Int8Array(niftiImage);
            maskData = new Int8Array(typedData.length).fill(0);
        } else if (niftiHeader.datatypeCode === nifti.NIFTI1.TYPE_UINT16) {
            typedData = new Uint16Array(niftiImage);
            maskData = new Uint16Array(typedData.length).fill(0);
        } else if (niftiHeader.datatypeCode === nifti.NIFTI1.TYPE_UINT32) {
            typedData = new Uint32Array(niftiImage);
            maskData = new Uint32Array(typedData.length).fill(0);
        } else {
            console.log("initTypedData: Error unknown header type");
            console.log(niftiHeader.datatypeCode);
            return;
        }
        if (niftiHeader.scl_slope!=1 || niftiHeader.scl_inter!=0){
            upperLeftInfoBar.innerHTML="RESCALED, because of slope or baseline"
            upperLeftInfoBar.innerHTML+="<br> Downloaded mask "
            upperLeftInfoBar.innerHTML+="might have weird values in some programs"
            


            var slope = niftiHeader.scl_slope
            var baseline = niftiHeader.scl_inter
            var newTypedData = new Float32Array(typedData.length)


            for (var counter=0; counter < typedData.length; counter++){
                newTypedData[counter]=(typedData[counter]*slope)+baseline
            }
            typedData = newTypedData
            //need to change the header that is used when saving mask,
            //in it remove slope and inter
        }
    }
    else{
        var oneSlice = ctx.cols*ctx.rows;
        try {
            typedData = new Float32Array(oneSlice*(parseInt(ctx.slider.max)+1));
        }
        catch(error) {
            typedData = new Int16Array(oneSlice*(parseInt(ctx.slider.max)+1));
            console.log("Too large file that didn't fit in memory, so created Int16")
            console.log("instead of Float32. This means decimal values got lost.")
        }
        typedData.set(loadedDicom.images[0].getInterpretedData());
        for (var i = 1; i<=parseInt(ctx.slider.max); i++){
            typedData.set(loadedDicom.images[i].getInterpretedData(), oneSlice*i)
        }
        maskData = new Int16Array(oneSlice*(parseInt(ctx.slider.max)+1)).fill(0);
    }

    ctx.typedData = typedData;
    ctx.maskData = maskData;
    ctx.segData = new Uint8ClampedArray(typedData.length).fill(0);
    ctx.DG = {
        positive : true,
        temp : new Int8Array(ctx.cols*ctx.rows).fill(0),
        full : new Int8Array(typedData.length).fill(0)
    }
    ctx.memorySeg = new Int8Array(ctx.cols*ctx.rows).fill(0)


    //thisslice
    var slice = ctx.slider.value;
    var sliceSize = ctx.cols * ctx.rows;
    var sliceOffset = sliceSize * slice;

    var thisslice = ctx.typedData.slice(sliceOffset,sliceOffset+sliceSize)

    initIntensityOnFirstLoad(thisslice)
}




// var loadedDicom
function readDicom(evt, loaded=false) {
    if (!loaded){
        //by button upload
        var files = evt.target.files;
    }
    else{
        //by drag over
        var files = evt
    }
    var series = new daikon.Series();
    var arrayBuffer
    var counter = 0
    var max = files.length

    for (var ctr in files) {
        if (!isNaN(ctr)) {
            var promise1 = new Promise(function(resolve) {
                var name = files[ctr];
                var reader = new FileReader();
                reader.onloadend = function() {
                    
                    arrayBuffer = reader.result;
                    var image = daikon.Series.parseImage(new DataView(arrayBuffer));

                    if (image === null) {
                        console.error(daikon.Series.parserError);
                    } else if (image.hasPixelData()) {
                        // if it's part of the same series, add it
                        if ((series.images.length === 0) || 
                                (image.getSeriesId() === series.images[0].getSeriesId())) {
                            series.addImage(image);
                            counter++
                            if (counter==max){
                                loadedDicom = series
                                buildDicom()
                            }
                            //console.log("halla")
                        }
                    }
                }
                
                reader.readAsArrayBuffer(name.slice());
                //console.log("heh")
                resolve()
                });
            promise1.then({});
        }
    }
}

function preventDropDefaults (e) {
    e.preventDefault()
    e.stopPropagation()
}

// function dragEnterHandler(){
//     console.log('dragEnter');
//     drop_ctx.fillStyle = 'rgb(180, 180, 180)';
//     drop_ctx.fillRect(0, 0, drop_ctx.canvas.width,drop_ctx.canvas.height)
//     drop_ctx.fillStyle = 'rgb(0, 0, 0)';
//     drop_ctx.font = "20px Arial";
//     drop_ctx.fillText("Drag NIfTI file or DICOM files over here", 75, 250);
//     drop_ctx.fillText("or select file(s) with button top right", 92, 280);
// }

// function dragLeaveHandler(){
//     console.log('dragLeave');
//     drop_ctx.fillStyle = 'rgb(128, 128, 128)';
//     drop_ctx.fillRect(0, 0, drop_ctx.canvas.width,drop_ctx.canvas.height)
//     drop_ctx.fillStyle = 'rgb(0, 0, 0)';
//     drop_ctx.font = "20px Arial";
//     drop_ctx.fillText("Drag NIfTI file or DICOM files over here", 75, 250);
//     drop_ctx.fillText("or select file(s) with button top right", 92, 280);
// }

// //executes following when dropping the data
// function dropHandler(e){
//     console.log('drop');
//     let dt = e.dataTransfer
//     let files = dt.files
//     if (files[0].name.includes(".nii")){
//         readNiiFile(files[0]);
//     }
//     else {
//         readDicom(files, loaded=true);
//     }
// }



// function loadDemo(filename){
//     drop_ctx.fillStyle = 'rgb(128, 128, 128)';
//     drop_ctx.fillRect(0, 0, drop_ctx.canvas.width,drop_ctx.canvas.height)
//     drop_ctx.fillStyle = 'rgb(0, 0, 0)';
//     drop_ctx.font = "20px Arial";
//     drop_ctx.fillText("LOADING, please wait", 70, 250);
//     fetch(filename)
//     .then(
//         function(response) {
//             if (response.status !== 200) {
//                 console.log('Looks like there was a problem. Status Code: ' +
//                 response.status);
//             return;
//             }
//             // Examine the text in the response
//             response.blob().then(function(data) {
//                 readNiiFile(data);
//             });
//         }
//     )
//     .catch(function(err) {
//         console.log('Fetch Error :-S', err);
//     });
// }