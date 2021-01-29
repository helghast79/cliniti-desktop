function memorizeSlice(){
    thectx.memorySeg.fill(0)
    var slice = thectx.slider.value;
    var sliceSize = thectx.cols * thectx.rows;
    var sliceOffset = sliceSize * slice;
    for (var p=0; p<sliceSize; p++){
        thectx.memorySeg[p] = thectx.segData[sliceOffset+p]
    }
}

function changeLabelValue(fromLabel, toLabel){
    let total = thectx.segData.length
    let segdata = thectx.segData
    for (let p=0; p < total; p++){
        if (segdata[p]==fromLabel){
            segdata[p] = toLabel
        }
    }
    requestAnimationFrame(simpleDrawCanvas)
}




function arrayFlipUpDown(data, rows, cols){
    newData = new Float32Array(data.length)

    for (var row=0; row < rows; row++){
        for (var col=0; col < cols; col++){
            var rowOffset = row*cols
            var invertedRowOffset = (rows-row-1)*cols
            newData[invertedRowOffset+col] = data[rowOffset+col]
        }
    }
    return newData
}
function arrayMirror(data, rows, cols){
    newData = new Float32Array(data.length)

    for (var row=0; row < rows; row++){
        for (var col=0; col < cols; col++){
            var rowOffset = row*cols
            newData[rowOffset+(cols-col-1)] = data[rowOffset+col]
        }
    }
    return newData
}
function arrayRot90(data, rows, cols){
    newData = new Float32Array(data.length)

    for (var row=0; row < rows; row++){
        for (var col=0; col < cols; col++){
            var rowOffset = row*cols
            var newOffset = rows*col
            newData[newOffset+(rows-row)] = data[rowOffset+col]
        }
    }
    return newData
}
function arrayTransformAuto(data, rows, cols, reverse=false){
    //if no transform...
    if (rotationCSS==0 && !mirrorActivated && !mirrorVerticalActivated){
        return data
    }

    //mirror first if normal and mirror last if it is reverse
    if (mirrorActivated && !reverse){
        data = arrayMirror(data, rows, cols)
    }

    //mirror first if normal and mirror last if it is reverse
    if (mirrorVerticalActivated ){
        data = arrayFlipUpDown(data, rows, cols)
    }

    if (rotationCSS==0 && !reverse){
        return data
    }

    if (rotationCSS==90 && !reverse){
        //the if is because otherwise with rows!=cols doesn't work for some reason
        if (cols==rows){
            data = arrayRot90(data, cols, rows)
        }
        return data
    }
    if (rotationCSS==180 && !reverse){
        data = arrayRot90(data, rows, cols)
        data = arrayRot90(data, cols, rows)
        return data
    }
    if (rotationCSS==270 && !reverse){
        if (cols==rows){
            data = arrayRot90(data, rows, cols)
            data = arrayRot90(data, rows, cols)
            data = arrayRot90(data, rows, cols)
        }
        return data
    }


    if (rotationCSS==90 && reverse){
        if (cols==rows){
            data = arrayRot90(data, cols, rows)
            data = arrayRot90(data, rows, cols)
            data = arrayRot90(data, cols, rows)
        }
    }
    if (rotationCSS==180 && reverse){
        data = arrayRot90(data, rows, cols)
        data = arrayRot90(data, cols, rows)
    }
    if (rotationCSS==270 && reverse){
        if (cols==rows){
            data = arrayRot90(data, rows, cols)
        }
    }
    if (mirrorActivated && reverse){
        data = arrayMirror(data, rows, cols)
    }
    return data
    
}



function rot90CSS(){
    rotationCSS+= 90
    if (rotationCSS==360){rotationCSS = 0}
    changeCSSTransform()
    
    fitToScreen()
    requestAnimationFrame(simpleDraw)
 }

function mirrorCSS(){
    mirrorActivated=!mirrorActivated
    changeCSSTransform()
    requestAnimationFrame(simpleDraw)
}
function mirrorCSSHorizontal(){
    mirrorVerticalActivated=!mirrorVerticalActivated
    changeCSSTransform()
    requestAnimationFrame(simpleDraw)
}

function changeCSSTransform(){

    const mirrorX = mirrorActivated ? -1 : 1
    const mirrorY = mirrorVerticalActivated ? -1 : 1

    document.getElementById("bg_canvas").style.transform = "rotate("+String(rotationCSS)+"deg) scale("+String(mirrorX)+","+String(mirrorY)+")"
    document.getElementById("pr_canvas").style.transform = "rotate("+String(rotationCSS)+"deg) scale("+String(mirrorX)+","+String(mirrorY)+")"
    document.getElementById("vis_canvas").style.transform = "rotate("+String(rotationCSS)+"deg) scale("+String(mirrorX)+","+String(mirrorY)+")"
}


// //modal stuff
// var modalLemo = document.getElementById("controlsModal");
// var modelsModalLemo = document.getElementById("modelsModal");

// // Get the button that opens the modal
// var btnLemo = document.getElementById("controlsModalBtn");
// var modelsBtnLemo = document.getElementById("controlsModelModalBtn");





// When the user clicks the button, open the modal 
// btnLemo.onclick = function() {
    
//     if( modalLemo.style.display === 'block'){
//         modalLemo.style.display = "none";
//     }else{
//         modalLemo.style.display = "block";
//     }
// }
// modelsBtnLemo.onclick = function() {
    
//     //startPrediction();//check nifti-viewer.js

//     // if( modelsModalLemo.style.display === 'block'){
//     //     modelsModalLemo.style.display = "none";
//     // }else{
//     //     modelsModalLemo.style.display = "block";
//     // }
// }

// // When the user clicks anywhere outside of the modal, close it
// window.onclick = function(event) {
//     if (event.target == modalLemo) {
//         modalLemo.style.display = "none";
//     }
//     if (event.target == modelsModalLemo) {
//         modelsModalLemo.style.display = "none";
//     }
// }



// function changeWindImData(){
//     windowedImageDataPredicting = document.getElementById("windowImDataChBox").checked;
// }

// var fullscreenActivated = false
// function fullscreenSwitch(){
//     if (fullscreenActivated) {
//         closeFullscreen();
//         fullscreenActivated = false
//     }
//     else{
//         openFullscreen()
//         fullscreenActivated = true
//     }
// }

// function openFullscreen() {
//     var elem = document.documentElement;
//     if (elem.requestFullscreen) {
//         elem.requestFullscreen();
//     } else if (elem.mozRequestFullScreen) { /* Firefox */
//         elem.mozRequestFullScreen();
//     } else if (elem.webkitRequestFullscreen) { /* Chrome, Safari & Opera */
//         elem.webkitRequestFullscreen();
//     } else if (elem.msRequestFullscreen) { /* IE/Edge */
//         elem.msRequestFullscreen();
//     }
// }

// function closeFullscreen() {
//     if (document.exitFullscreen) {
//       document.exitFullscreen();
//     } else if (document.mozCancelFullScreen) {
//       document.mozCancelFullScreen();
//     } else if (document.webkitExitFullscreen) {
//       document.webkitExitFullscreen();
//     } else if (document.msExitFullscreen) {
//       document.msExitFullscreen();
//     }
// }




function meanOfArray(array){
    let sum = array.reduce((previous, current) => current += previous);
    let avg = sum / array.length;
    return avg
}
function medianOfArray(array){
    array.sort((a, b) => a - b);
    let median = (array[(array.length - 1) >> 1] + array[array.length >> 1]) / 2
    return median
}
function stdOfArray(array){
    let n = array.length;
    let mean = array.reduce((a,b) => a+b)/n;
    let s = Math.sqrt(array.map(x => Math.pow(x-mean,2)).reduce((a,b) => a+b)/n);
    return s
}

function minMaxArray(arr) {
    let min = arr[0]
    let max = arr[0];
    let total = arr.length
    for (let i = 0; i < total; i++) {
      let v = arr[i];
      min = (v < min) ? v : min;
      max = (v > max) ? v : max;
    }
  
    return [min, max];
  }


  
// async function firstAsync() {
//     let promise = new Promise((res) => {
//         tf.tidy(() => {predictCurrentSlice(deepGrowModel, windowedImageDataPredicting)});
//         res()
//     });
//     await promise;
//     DGRunning = false;
// };

// lemoWorker = new Worker("webWorker.js");
// lemoWorker.onmessage = function(e) {
//     uns_ctx_mask.putImageData(e.data,0,0);
//     saveCanvasToMask(thectx)
//     draw(vis_canvas, posx, posy)
//     DGRunning = false
// }


// var segmentAboveBelow = 0

function segmToMaskData(segmImgData, segmValue=1){
    //let time0 = Date.now()

    // for loop, where all positive become 1
    let slice = thectx.slider.value;
    let sliceSize = thectx.sliceSize;
    let sliceOffset = sliceSize * slice;

    //"detaching from DOM", see http://www.onaluf.org/en/entry/13
    let segmImgData2 = segmImgData.data
    let total = segmImgData2.length
    let segData = thectx.segData
    let labels = thectx.labels
    let lockedStatus, pos, segValueOfVoxel

    for (let p4=0; p4<total; p4+=4){
        if (segmImgData2[p4]>0){
            pos = sliceOffset+p4/4
            segValueOfVoxel = segData[pos]
            if (segValueOfVoxel>0 && segValueOfVoxel!=segmValue){
                lockedStatus = labels[segValueOfVoxel].locked
                if (!lockedStatus){
                    segData[pos] = segmValue
                }
            }
            else{
                segData[pos] = segmValue
            }

            if (segmentAboveBelow>0){
                for (let c=1; c<=segmentAboveBelow*2; c+=1){
                    if (c<=segmentAboveBelow){
                        if (thectx.slider.value-c>=0){
                            var newSlice = thectx.slider.value - c
                            var newSliceOffset = sliceSize * newSlice
                        }
                    }
                    else{
                        if (thectx.slider.value-segmentAboveBelow+c <= parseInt(thectx.slider.max)){
                            var newSlice = thectx.slider.value-segmentAboveBelow+c
                            var newSliceOffset = sliceSize * newSlice
                        }
                    }
                    let pos = newSliceOffset+p4/4
                    let segValueOfVoxel = segData[pos]
                    if (segValueOfVoxel>0){
                        lockedStatus = labels[segValueOfVoxel].locked
                        if (!lockedStatus){
                            segData[pos] = segmValue
                        }
                    }
                    else{
                        segData[pos] = segmValue
                    }
                }
            }

        }
    }
    //console.log("takes" + String(Date.now()-time0))
}

function thrsToMaskData(segmImgData, segmValue=1){
    //var time0 = Date.now()

    let slice = thectx.slider.value;
    let sliceSize = thectx.sliceSize;
    let sliceOffset = sliceSize * slice;
    let typedData = thectx.typedData;

    let segmImgData2 = segmImgData.data
    let total = segmImgData2.length

    for (let p=0; p<total; p+=4){
        if (segmImgData2[p+3]>0){
            let pos = sliceOffset+p/4
            if (typedData[pos]>=lowerThreshold && typedData[pos]<=upperThreshold){
                let segValueOfVoxel = thectx.segData[pos]
                if (segValueOfVoxel>0){
                    let lockedStatus = thectx.labels[segValueOfVoxel].locked
                    if (!lockedStatus){
                        thectx.segData[pos] = segmValue
                    }
                }
                else{
                    thectx.segData[pos] = segmValue
                }
            }

            if (segmentAboveBelow>0){
                for (let c=1; c<=segmentAboveBelow*2; c+=1){
                    if (c<=segmentAboveBelow){
                        if (thectx.slider.value-c>=0){
                            var newSlice = thectx.slider.value - c
                            var newSliceOffset = sliceSize * newSlice
                        }
                    }
                    else{
                        if (thectx.slider.value-segmentAboveBelow+c <= parseInt(thectx.slider.max)){
                            var newSlice = thectx.slider.value-segmentAboveBelow+c
                            var newSliceOffset = sliceSize * newSlice
                        }
                    }
                    let pos = newSliceOffset+p/4
                    if (typedData[pos]>=lowerThreshold && typedData[pos]<=upperThreshold){
                        let segValueOfVoxel = thectx.segData[pos]
                        if (segValueOfVoxel>0){
                            let lockedStatus = thectx.labels[segValueOfVoxel].locked
                            if (!lockedStatus){
                                thectx.segData[pos] = segmValue
                            }
                        }
                        else{
                            thectx.segData[pos] = segmValue
                        }
                    }
                }
            }
        }
    }
    //console.log("takes" + String(Date.now()-time0))
}

function visualizeMaskData(){
    //var time0 = Date.now()
    //can make faster by updating just part of it, the part that is getting changed
    //ok speed...approx 1-6

    let slice = thectx.slider.value;
    let sliceSize = thectx.sliceSize;
    let sliceOffset = sliceSize * slice;
    let imageData = new ImageData(thectx.cols, thectx.rows)
    //let imageData = uns_ctx_mask.createImageData(thectx.cols, thectx.rows);
    //testing fix by "detaching from DOM", see http://www.onaluf.org/en/entry/13
    let imageData2 = imageData.data

    let maskData = thectx.segData;

    let shortcut = thectx.labels
    for (let p=0; p<sliceSize; p=p+1){

        let value = maskData[sliceOffset+p];
        if (value>0){
            let p4 = p*4;
            let colormap = shortcut[value].colormap;
            imageData2[p4] = colormap[0];
            imageData2[p4+1] = colormap[1];
            imageData2[p4+2] = colormap[2];
            imageData2[p4+3] = shortcut[value].opacity;
            //evt show borders
            if (highlightMaskBoundaries){
                if (maskData[sliceOffset+p-1]==value && maskData[sliceOffset+p+1]==value && maskData[sliceOffset+p+thectx.cols]==value && maskData[sliceOffset+p-thectx.cols]==value){
                    imageData2[p4+3] = 50
                }
            }
        }
    }
    imageData.data = imageData2

    uns_ctx_mask.putImageData(imageData, 0 ,0);
    //console.log("takes" + String(Date.now()-time0))

}

function thresholdFunction(data, uTh, lTh){
    //makes all above upper thr value = upper thr value and same for lower.
    let length = data.length
    for (let p=0; p<length; p=p+1){
        if (data[p]>uTh){
            data[p] = uTh
        }
        else if (data[p]<lTh){
            data[p] = lTh
        }
    }
    return data
}


function fillColorFromMousePos(){

    memorizeSlice()

    let slice = parseInt(thectx.slider.value);
    let sliceSize = thectx.sliceSize;
    let sliceOffset = sliceSize * slice;
    let sliceMask = thectx.segData.slice(sliceOffset,sliceOffset+sliceSize)

    let posX = posx/scaleValue - translationX;
    let posY = posy/scaleValue - translationY;
    let island

    if (!thresholdActivated){
        island = island2DFunction(sliceMask, posX, posY, thectx.rows, thectx.cols,do0=true)
    }
    else {
        let imageData = thectx.typedData.slice(sliceOffset,sliceOffset+sliceSize)
        island = island2DFunction(sliceMask, posX, posY, thectx.rows, thectx.cols,do0=true, threshold=true, imageData=imageData)
    }

    let segmValue = thectx.labels.currentLabel

    for (let p=0; p<island.length; p+=1){
        if (island[p]>0){
            let segValueOfVoxel = thectx.segData[sliceOffset+p]
            if (segValueOfVoxel>0){
                let lockedStatus = thectx.labels[segValueOfVoxel].locked
                if (!lockedStatus){
                    thectx.segData[sliceOffset+p] = segmValue
                }
            }
            else {
                thectx.segData[sliceOffset+p] = segmValue
            }
        }
    }

}

function island2DFunction(data, pointPosX, pointPosY, rows, cols, do0=false, threshold=false, imageData=false){

    let length = data.length

    //switch
    let tempx = pointPosX
    pointPosX = Math.floor(pointPosY)
    pointPosY = Math.floor(tempx)
    let temprows = rows
    rows = cols
    cols = temprows


    let startPixelVal = data[(rows*pointPosX)+pointPosY]
    if (startPixelVal==0 && !do0){
        console.log("point is in background")
        return
    }

    //def new island that will be filled
    let newIsland = new Uint8Array(length).fill(0)
    newIsland[(rows*pointPosX)+pointPosY] = 1

    let theList = []
    theList.push([pointPosX,pointPosY])

    while (theList.length>0){

        [pointX, pointY] = theList.pop()

        if (pointX<cols-1){
            let pXp = pointX+1
            if (newIsland[rows*(pXp)+pointY]!=1){
                if (data[rows*pXp+pointY]==startPixelVal){
                    if (!threshold){
                        newIsland[rows*pXp+pointY] = 1
                        theList.push([pXp, pointY])
                    }
                    else {
                        let value = imageData[rows*pXp+pointY]
                        if (value>=lowerThreshold && value<=upperThreshold){
                            newIsland[rows*pXp+pointY] = 1
                            theList.push([pXp, pointY])
                        }
                    }
                }
            }
        }
        if (pointX>0){
            let pXm = pointX-1
            if (newIsland[rows*(pXm)+pointY]!=1){
                if (data[rows*pXm+pointY]==startPixelVal){
                    if (!threshold){
                        newIsland[rows*pXm+pointY] = 1
                        theList.push([pXm, pointY])
                    }
                    else {
                        let value = imageData[rows*pXm+pointY]
                        if (value>=lowerThreshold && value<=upperThreshold){
                            newIsland[rows*pXm+pointY] = 1
                            theList.push([pXm, pointY])
                        }
                    }
                }
            }
        }        
        if (pointY<rows-1){
            let pYp = pointY+1
            if (newIsland[rows*pointX+pYp]!=1){
                if (data[rows*pointX+pYp]==startPixelVal){
                    if (!threshold){
                        newIsland[rows*pointX+pYp] = 1
                        theList.push([pointX, pYp])
                    }
                    else {
                        let value = imageData[rows*pointX+pYp]
                        if (value>=lowerThreshold && value<=upperThreshold){
                            newIsland[rows*pointX+pYp] = 1
                            theList.push([pointX, pYp])
                        }
                    }
                }
            }
        }        
        if (pointY>0){
            let pYm = pointY-1
            if (newIsland[rows*pointX+pYm]!=1){
                if (data[rows*pointX+pYm]==startPixelVal){
                    if (!threshold){
                        newIsland[rows*pointX+pYm] = 1
                        theList.push([pointX, pYm])
                    }
                    else {
                        let value = imageData[rows*pointX+pYm]
                        if (value>=lowerThreshold && value<=upperThreshold){
                            newIsland[rows*pointX+pYm] = 1
                            theList.push([pointX, pYm])
                        }
                    }
                }
            }
        }     
    }
    
    return newIsland

}





function island3DFromPointV2(imData, segData, pointPosX, pointPosY, currentSlice, rows, cols){
    let length = imData.length

    let pointPosRowOffset = currentSlice * rows * cols
    let pointZMax = length/rows/cols - 1

    pointPosX = Math.floor(pointPosX)
    pointPosY = Math.floor(pointPosY)

    let startPixelPos = pointPosRowOffset+(cols*pointPosY)+pointPosX

    let startPixelImVal = imData[startPixelPos]
    let startPixelSegVal = segData[startPixelPos]
    //if startPixelVal outside threshold, stop here should be implemented
    //if pressing on segmentation, then should perform other kind of function

    let newIsland = new Uint8Array(length).fill(0)
    
    //newIsland[startPixelPos] = 1

    let theList = []
    theList.push([pointPosX,pointPosY,currentSlice])

    let pointX, pointY, pointZ

    let colsXrows = rows * cols

    let addToListFunction 
    
    if (startPixelSegVal==0){
        addToListFunction = function(pos, pX, pY, pZ){
            if (newIsland[pos]==0 && segData[pos]==0){
                if (thresholdActivated){
                    if (imData[pos]>=lowerThreshold && imData[pos]<=upperThreshold){
                        newIsland[pos] = 1
                        theList.push([pX, pY, pZ])
                    }
                }
                else{
                    newIsland[pos] = 1
                    theList.push([pX, pY, pZ])
                }
            }
        }
    }
    else{
        if (!thectx.labels[startPixelSegVal].locked){
            addToListFunction = function(pos, pX, pY, pZ){
                if (newIsland[pos]==0 && segData[pos]==startPixelSegVal){
                    if (thresholdActivated){
                        if (imData[pos]>=lowerThreshold && imData[pos]<=upperThreshold){
                            newIsland[pos] = 1
                            theList.push([pX, pY, pZ])
                        }
                    }
                    else{
                        newIsland[pos] = 1
                        theList.push([pX, pY, pZ])
                    }
                }
            }
        }
    }

    while (theList.length>0){
        let points = theList.pop()
        pointX = points[0]
        pointY = points[1]
        pointZ = points[2]

        if (pointZ < pointZMax){
            let pZ = pointZ + 1
            let pY = pointY
            let pX = pointX
            let pos = pZ*colsXrows+cols*pY+pX

            addToListFunction(pos, pX, pY, pZ)
        }

        if (pointZ > 0){
            let pZ = pointZ - 1
            let pY = pointY
            let pX = pointX
            let pos = pZ*colsXrows+cols*pY+pX

            addToListFunction(pos, pX, pY, pZ)
        }

        if (pointY < rows-1){
            let pZ = pointZ
            let pY = pointY + 1
            let pX = pointX
            let pos = pZ*colsXrows+cols*pY+pX

            addToListFunction(pos, pX, pY, pZ)
        }

        if (pointY > 0){
            let pZ = pointZ
            let pY = pointY - 1
            let pX = pointX
            let pos = pZ*colsXrows+cols*pY+pX

            addToListFunction(pos, pX, pY, pZ)
        }

        if (pointX < cols-1){
            let pZ = pointZ
            let pY = pointY
            let pX = pointX + 1
            let pos = pZ*colsXrows+cols*pY+pX

            addToListFunction(pos, pX, pY, pZ)
        }

        if (pointX > 0){
            let pZ = pointZ
            let pY = pointY
            let pX = pointX - 1
            let pos = pZ*colsXrows+cols*pY+pX

            addToListFunction(pos, pX, pY, pZ)
        }
    }

    return newIsland

}




function island3DFunction(data, pointPosX, pointPosY, currentSlice, rows, cols){

    let length = data.length

    //switch
    let tempx = pointPosX
    let pointX, pointY, pointZ
    pointPosX = Math.floor(pointPosY)
    pointPosY = Math.floor(tempx)
    var temprows = rows
    rows = cols
    cols = temprows


    var pointPosRowOffset = currentSlice * rows * cols
    var pointZMax = length/rows/cols - 1

    var startPixelVal = data[pointPosRowOffset+(rows*pointPosX)+pointPosY]
    if (startPixelVal==0){
        console.log("point is in background")
        return
    }

    //def new island that will be filled
    var newIsland = new Uint8Array(length).fill(0)
    newIsland[pointPosRowOffset+(rows*pointPosX)+pointPosY] = 1

    var theList = []
    theList.push([pointPosX,pointPosY,currentSlice])

    while (theList.length>0){

        var points = theList.pop()
        pointX = points[0]
        pointY = points[1]
        pointZ = points[2]

        if (pointZ<pointZMax){
            var pZp = pointZ+1
            var pos = pZp*rows*cols+rows*pointX+pointY

            if (newIsland[pos]!=1){
                if (data[pos]==startPixelVal){
                    newIsland[pos] = 1
                    theList.push([pointX, pointY, pZp])
                }
            }
        }

        if (pointZ>0){
            var pZm = pointZ-1
            var pos = pZm*rows*cols+rows*pointX+pointY

            if (newIsland[pos]!=1){
                if (data[pos]==startPixelVal){
                    newIsland[pos] = 1
                    theList.push([pointX, pointY, pZm])
                }
            }
        }

        if (pointX<cols-1){
            var pXp = pointX+1
            var pos = pointZ*rows*cols+rows*pXp+pointY

            if (newIsland[pos]!=1){
                if (data[pos]==startPixelVal){
                    newIsland[pos] = 1
                    theList.push([pXp, pointY, pointZ])
                }
            }
        }

        if (pointX>0){
            var pXm = pointX-1
            var pos = pointZ*rows*cols+rows*(pXm)+pointY

            if (newIsland[pos]!=1){
                if (data[pos]==startPixelVal){
                    newIsland[pos] = 1
                    theList.push([pXm, pointY, pointZ])
                }
            }
        }

        if (pointY<rows-1){
            var pYp = pointY+1
            var pos = pointZ*rows*cols+rows*pointX+pYp

            if (newIsland[pos]!=1){
                if (data[pos]==startPixelVal){
                    newIsland[pos] = 1
                    theList.push([pointX, pYp, pointZ])
                }
            }
        }

        if (pointY>0){
            var pYm = pointY-1
            var pos = pointZ*rows*cols+rows*pointX+pYm

            if (newIsland[pos]!=1){
                if (data[pos]==startPixelVal){
                    newIsland[pos] = 1
                    theList.push([pointX, pYm, pointZ])
                }
            }
        }     
    }
    
    return newIsland

}

// function logDownload(){
//     var formData = new FormData();
//     var blob = new Blob([Date.now()-thectx.startTime]);

//     formData.append("file", blob, "timeSpent");

//     var request = new XMLHttpRequest();

// /*     request.onload = function() {
//         if (request.status == 200) {
//         var blob = request.responseText;
//         console.log(blob)
//         console.log(request)
//         }
//     } */

//     request.open("POST", "http://84.211.239.59:5000/logSegDownload");
//     request.send(formData);
// }


function resizingPointerAnimationGrow() {
    if (DGInitialized){
        sizeOfCircle*=1.05;
    }
    else{
        sizeOfCircle*=1.011+(Date.now()-startTime)/10000;
        if (sizeOfCircle==0){
            sizeOfCircle=0.0001
        }
    }
    if (sizeOfCircle > 10000){
        sizeOfCircle = 10000
    }
    
    document.getElementById("pointerSizeText").value = sizeOfCircle//.toFixed(1)
    
    if (DGActivated && deepGrowModel.type != "DGV2"){
        requestAnimationFrame(simpleDraw)
    }
    else{
        changePointerSize()
    }

    if (resizingAct && !drawingNow){
        requestAnimationFrame(resizingPointerAnimationGrow);
    }
}


function changeMaskOpacityLoop(toDo){
    if (!changingMaskOpacity){
        return
    }

    if (toDo=="increaseMaskOpacity"){
        let x = parseFloat(document.querySelector("#pr_canvas").style.opacity);
        x += 0.02;
        if (x > 1) { x = 1; }
        changeMaskOpacity(x)
    }
    else if (toDo=="decreaseMaskOpacity"){
        var x = parseFloat(document.querySelector("#pr_canvas").style.opacity)
        x -= 0.02;
        if (x < 0) { x = 0; }
        changeMaskOpacity(x)
    }

    else if (toDo=="increasePointerOpacity"){
        let x
        if (DGInitialized){
            x = parseFloat(thectx.labels.dgPos.opacity/255)
            x += 0.02;
            if (x > 1) { x = 1; }
            thectx.labels.dgPos.opacity = parseInt(x*255);
            thectx.labels.dgNeg.opacity = parseInt(x*255);
        }
        else{
            x = parseFloat(thectx.labels.vis.opacity/255)
            x += 0.02;
            if (x > 1) { x = 1; }
            thectx.labels.vis.opacity = parseInt(x*255);
        }
        changePointerOpacity(x)
    }

    else if (toDo=="decreasePointerOpacity"){
        let x
        if (DGInitialized){
            x = parseFloat(thectx.labels.dgPos.opacity/255)
            x -= 0.02;
            if (x < 0) { x = 0; }
            thectx.labels.dgPos.opacity = parseInt(x*255);
            thectx.labels.dgNeg.opacity = parseInt(x*255);
        }
        else{
            x = parseFloat(thectx.labels.vis.opacity/255)
            x -= 0.02;
            if (x < 0) { x = 0; }
            thectx.labels.vis.opacity = parseInt(x*255);
        }
        changePointerOpacity(x)
    }



    window.setTimeout(function(){
        changeMaskOpacityLoop(toDo)
    },25)        

}


function resizingPointerAnimationShrink() {
    if (DGInitialized){
        sizeOfCircle/=1.05;
    }
    else{
        sizeOfCircle/=1.01+(Date.now()-startTime)/10000;
    }
    if (sizeOfCircle<0.0001){
        sizeOfCircle=0
    }
    
    document.getElementById("pointerSizeText").value = sizeOfCircle//.toFixed(1)
    
    if (DGActivated && deepGrowModel.type != "DGV2"){
        requestAnimationFrame(simpleDraw)
    }
    else{
        changePointerSize()
    }

    if (resizingAct){
        requestAnimationFrame(resizingPointerAnimationShrink);
    }
}




function changePointerOpacity(value, textChange="yes"){

    let text = document.getElementById("pointerOpacityText")

    let slider = document.getElementById("pointerOpacityRange")
    slider.value = parseFloat(value)
    
    if (value<0){value=0}
    if (value>1){value=1}

    if(value==0){
        text.style.backgroundColor="rgb(255,0,0)"
    }
    else{
        text.style.backgroundColor=""
    }

    if (DGInitialized){
        thectx.labels.dgPos.opacity = parseInt(value*255);
        thectx.labels.dgNeg.opacity = parseInt(value*255);
    }
    else{
        thectx.labels.vis.opacity = parseInt(value*255)
    }

    if (textChange=="yes"){
        text.value = parseFloat(value).toFixed(1)
    }
    requestAnimationFrame(simpleDraw)
}





function changeWindowing(min, max, radiological=false, changeInputs=true){
    
    if (radiological){
        //means min = windowWidth and max = windowLevel
        intensBaseline = max-(min/2)
        intensDiv = min/255
    }
    
    else{
        intensBaseline = min;
        intensDiv = (max-min)/255;
    }

    if (changeInputs){

        if (radiological){
            //then need to get the real min and max values
            min = intensBaseline
            max = (intensDiv*255)+min
        }

        // let inputMin = document.getElementById("windowingInputMin")
        // let inputMax = document.getElementById("windowingInputMax")
        
        // inputMin.value = min
        // inputMax.value = max

    }

    requestAnimationFrame(simpleDrawCanvas)
}



//Miguel: added this to check if webgl is available to use
function webgl_detect(return_context)
{
    if (!!window.WebGLRenderingContext) {
        var canvas = document.createElement("canvas"),
             names = ["webgl2", "webgl", "experimental-webgl", "moz-webgl", "webkit-3d"],
           context = false;

        for(var i=0;i< names.length;i++) {
            try {
                context = canvas.getContext(names[i]);
                if (context && typeof context.getParameter == "function") {
                    // WebGL is enabled
                    if (return_context) {
                        // return WebGL object if the function's argument is present
                        return {name:names[i], gl:context};
                    }
                    // else, return just true
                    return true;
                }
            } catch(e) {}
        }

        // WebGL is supported, but disabled
        return false;
    }

    // WebGL not supported
    return false;
}