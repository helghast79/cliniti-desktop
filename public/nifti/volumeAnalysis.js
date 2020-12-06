
//placement of voxel value show

// var upperLeftInfoBar = document.getElementById("upperLeftInfoBar");



//volume analysis button
// var volumeAnalysisButton = document.createElement("BUTTON");
// volumeAnalysisButton.style.padding = "0px 8px"
// volumeAnalysisButton.style.left = "140px"
// volumeAnalysisButton.style.top = "575px"
// volumeAnalysisButton.style.margin = "10px"
// volumeAnalysisButton.style.position = "absolute"
// volumeAnalysisButton.id = "mainButtonToAddSegValues"
// //volumeAnalysisButton.style.color = "blue"
// volumeAnalysisButton.style.fontSize = "12px"
// volumeAnalysisButton.innerHTML="Calc. volumes"
// document.getElementById("allText").appendChild(volumeAnalysisButton)

//function when clicking the button
function volumeAnalysis(){

    //adding the darkened background which covers whole page
    let background = document.createElement("div");
    background.style.position= "fixed"; 
    background.style.left= "0%";
    background.style.top="0%";
    background.style.width= "100%"; 
    background.style.height= "100%";
    background.style.backgroundColor= "rgb(0,0,0,0.4)";
    background.style.zIndex= "100"
    document.body.appendChild(background)
    background.onclick = function(){background.remove()}

    
    //adding the centered foreground
    div = document.createElement("div");
    div.style.position= "fixed"
    div.style.left= "20%";
    div.style.top="20%";
    div.style.width = "40%"
    div.style.height = "40%"
    div.style.padding = "2%"
    div.style.backgroundColor= "rgb(255,255,255,1)"
    background.appendChild(div)
    div.onclick = function(evt){
        evt.stopPropagation() //so that it doesn't click away
    }
    div.style.overflow= "auto" //scrollable


    //for each color add noew line
    for (let colorNr=1; colorNr<checkBoxValueCounter; colorNr+=1){
        let text = document.createElement("text")
        text.innerHTML = "Mask "+String(colorNr)+" volume:"
        

        let sumpixels = 0
        let volumeOneVoxel=thectx.niftiHeader["pixDims"][1]*thectx.niftiHeader["pixDims"][2]*thectx.niftiHeader["pixDims"][3]
        let total = thectx.segData.length
        let segData = thectx.segData

        for (let counter=0; counter < total; counter++){
            if (segData[counter]==colorNr){
                sumpixels+=1
            }
        }

        
        let text2 = document.createElement("text")
        text2.innerHTML += " "+String(((sumpixels*volumeOneVoxel)/1000).toFixed(3))+ " ml"
        text2.innerHTML += "<br>"
        text2.style.fontSize = "30px"


        let rgb = thectx.labels[colorNr].colormap
        text.style.backgroundColor = "rgb("+String(rgb[0])+","+String(rgb[1])+","+String(rgb[2])+")"
        text.style.fontSize = "30px"
        text.style.textShadow = "0px 0px 5px #ffffff"
        div.appendChild(text)
        div.appendChild(text2)
    }

}

//var areaAnalysisButton = document.createElement("BUTTON");
// areaAnalysisButton.style.padding = "0px 8px"
// areaAnalysisButton.style.left = "140px"
// areaAnalysisButton.style.top = "592px"
// areaAnalysisButton.style.margin = "10px"
// areaAnalysisButton.style.position = "absolute"
// areaAnalysisButton.id = "mainButtonToAddSegValues"
// //areaAnalysisButton.style.color = "blue"
// areaAnalysisButton.style.fontSize = "12px"
// areaAnalysisButton.innerHTML="Calc. axes"
// document.getElementById("allText").appendChild(areaAnalysisButton)


// var axesText = document.createElement("text");
// axesText.style.padding = "0px 8px"
// axesText.style.left = "32px"
// axesText.style.top = "576px"
// axesText.style.margin = "10px"
// axesText.style.position = "absolute"
// axesText.id = "mainButtonToAddSegValues"
// axesText.style.color = "white"
// axesText.style.fontSize = "12px"
// axesText.onclick = function(){axesText.innerHTML = " "}

// document.getElementById("allText").appendChild(axesText)

//areaAnalysisButton.onclick = function(){areaAnalysisExecute(label = thectx.labels.currentLabel)}

function areaAnalysisExecute(label=1){

    var drawLines = true

    //1.selecting positive voxels. Next step is to select only outer voxels

    var slice = thectx.slider.value;
    var sliceSize = thectx.cols * thectx.rows;
    var sliceOffset = sliceSize * slice;

    var emptyArray=[];
    var firstRow = 100000000
    var lastRow = 0
    var firstCol = 100000000
    var lastCol = 0

    var saveLastCol = false

    for (var row = 0; row < thectx.rows; row++) {
        var rowOffset = row * thectx.cols;

        firstCol = 100000000
        lastCol = 0
        saveLastCol = false

        for (var col = 0; col < thectx.cols; col++) {
            var offset = sliceOffset + rowOffset + col;
            if (thectx.segData[offset] == label){
                
                if (row<=firstRow){
                    //adds all in top row
                    firstRow=row
                    emptyArray.push([row,col])
                }
                if (row>lastRow){
                    //saves bottom row
                    lastRow=row
                }
                if (col<firstCol){
                    //adds first col
                    firstCol=col
                    emptyArray.push([row,col])
                }
                if (col>lastCol){
                    //saves last col
                    lastCol=col
                    saveLastCol = true
                }
            }

        }

        //adds last col
        if (saveLastCol){
            emptyArray.push([row, lastCol])
        }
    }

    //adds all in last row
    rowOffset = lastRow * thectx.cols;
    for (var col = 0; col < thectx.cols; col++) {
        var offset = sliceOffset + rowOffset + col;
        if (thectx.segData[offset] == label){
            emptyArray.push([lastRow,col])
        }
    }

    //remove duplicates
    emptyArray = removeDuplicates(emptyArray);
    function removeDuplicates(array) {
        return emptyArray.filter(( t={}, a=> !(t[a]=a in t) ));
        //magic from https://stackoverflow.com/questions/44014799/javascript-how-to-remove-duplicate-arrays-inside-array-of-arrays
    };





    function measureDistanceAndAngle(x1, y1, x2, y2){
        var x_diff = Math.abs(x1-x2)+1
        var y_diff = Math.abs(y1-y2)+1
        var hypothenuse = Math.sqrt(x_diff**2+y_diff**2)

        var degrees;
        var deg90;
        //to get correct angle i y direction (including negative, -90 to 90).
        var y_diff = y1-y2
        if (y_diff>=0){y_diff+=1}
        else{y_diff-=1}
        var DD = measureAngle(x_diff, y_diff)

        degrees = DD[0]
        deg90 = DD[1]

        return [hypothenuse, degrees, deg90]
    }

    function measureAngle(deltaY, deltaX){
        //mixup between what is x and y. Seems to work now, from -90 to 90
        var rad = Math.atan2(deltaX, deltaY)
        var degrees = rad * (180 / Math.PI)
        var deg90
        if (degrees>0){
            deg90 = degrees - 90
        }
        else{
            deg90 = degrees + 90
        }
        return[degrees, deg90]
    }

    
    //measure longest distance and get x and y locations
    //also measure angles between all points
    var longestDistance = 0
    var longestDistanceAngle = 0
    var x1,y1,x2,y2
    
    
    var longList = []
    for (var p = 0; p < emptyArray.length; p++) {
        var xy1 = emptyArray[p]
        for (var q = p; q < emptyArray.length; q++) {
            xy2 = emptyArray[q]
            var dist
            var degrees
            var deg90
            
            var DDD = measureDistanceAndAngle(xy1[0],xy1[1],xy2[0],xy2[1])
            dist = DDD[0]
            degrees = DDD[1]
            deg90 = DDD[2]
            longList.push([xy1[0], xy1[1], xy2[0], xy2[1], dist, degrees, deg90])

            if (dist>longestDistance){
                longestDistance = dist
                longestDistanceAngle = degrees
                x1=xy1[0]
                y1=xy1[1]
                x2=xy2[0]
                y2=xy2[1]
            }

        }
    }

    //draw long axis end points
    var imageData = uns_ctx_mask.createImageData(1, 1);
    imageData.data[0] = 50
    imageData.data[1] = 255
    imageData.data[2] = 100
    imageData.data[3] = thectx.labels[1].opacity
    uns_ctx_mask.putImageData(imageData, y1 ,x1);
    uns_ctx_mask.putImageData(imageData, y2 ,x2);

    if (drawLines){
        uns_ctx_mask.beginPath();
        uns_ctx_mask.moveTo(y1, x1);
        uns_ctx_mask.lineTo(y2, x2);
        uns_ctx_mask.strokeStyle = "rgb(50 255 100)"
        uns_ctx_mask.stroke();
    }



    //find longest short axis length within 10 deg 90 deg to long axis longest
    var longestDistanceShortAxis = 0
    var shortAxisDraw = false

    for (var p = 0; p < longList.length; p++) {
        dist = longList[p][4]
        
        ShAxDegrees = longList[p][6]
        
        if (dist>longestDistanceShortAxis && Math.abs(ShAxDegrees-longestDistanceAngle)<2){
            longestDistanceShortAxis = dist
            x1 = longList[p][0]
            y1 = longList[p][1]
            x2 = longList[p][2]
            y2 = longList[p][3]
            shortAxisDraw = true
        }
    }

    //drawing short axis end points
    if (shortAxisDraw){

        if (drawLines){
            uns_ctx_mask.lineWidth = 1
            uns_ctx_mask.shadowColor = 'black';
            uns_ctx_mask.shadowBlur = 10
            uns_ctx_mask.beginPath();
            uns_ctx_mask.moveTo(y1, x1);
            uns_ctx_mask.lineTo(y2, x2);
            uns_ctx_mask.strokeStyle = "rgb(200 100 0)"
            uns_ctx_mask.stroke();
        }

        var imageData = uns_ctx_mask.createImageData(1, 1);
        imageData.data[0] = 200
        imageData.data[1] = 100
        imageData.data[3] = thectx.labels[label].opacity
        uns_ctx_mask.putImageData(imageData, y1 ,x1);
        uns_ctx_mask.putImageData(imageData, y2 ,x2);
    }

    pr_ctx.scale(scaleValue, scaleValue);
    pr_ctx.drawImage(uns_canvas_mask, translationX, translationY);
    pr_ctx.scale(1/scaleValue, 1/scaleValue);

    //upperLeftInfoBar.style.fontSize="30px"

    axesText.innerHTML="long axis: "+String((longestDistance*thectx.niftiHeader["pixDims"][1]).toFixed(1)) + "mm"
    axesText.innerHTML+="<br>"+"short axis: "+String((longestDistanceShortAxis*thectx.niftiHeader["pixDims"][1]).toFixed(1)) + "mm"
    /* upperLeftInfoBar.innerHTML="long axis: "+String((longestDistance*thectx.niftiHeader["pixDims"][1]).toFixed(1)) + "mm"
    upperLeftInfoBar.innerHTML+="<br>"+"short axis: "+String((longestDistanceShortAxis*thectx.niftiHeader["pixDims"][1]).toFixed(1)) + "mm" */
}



//draw full lines
//write out results visibly
//write also area

//evt. make changeable colors
//evt. to make better use all pixels near edge, not only ends. 
//     This will surely drive perf. down...maybe not much though


function roiAreaAnalysis(){
    var checkIfExists = document.getElementById("roiAreaAnalysis");
    if (checkIfExists!=null){
        checkIfExists.remove()
        return
    }
    //adding the darkened background which covers whole page
    let background = document.createElement("div");
    background.style.position= "fixed"; 
    background.style.left= "0%";
    background.style.top="0%";
    background.style.width= "100%"; 
    background.style.height= "100%";
    background.style.backgroundColor= "rgb(0,0,0,0.4)";
    background.id = "roiAreaAnalysis"
    document.body.appendChild(background)
    background.onclick = function(){background.remove()}
    
    //adding the centered foreground
    div = document.createElement("div");
    div.style.position= "fixed"
    div.style.left= "20%";
    div.style.top="20%";
    div.style.width = "40%"
    div.style.height = "40%"
    div.style.padding = "2%"
    div.style.backgroundColor= "rgb(255,255,255,1)"
    background.appendChild(div)
    //div.onclick = function(evt){
    //    evt.stopPropagation() //so that it doesn't click away
    //
    div.style.overflow= "auto" //scrollable



    //copy from when pressing "i"
    var unseenRoi =  uns_ctx_vis.getImageData(0,0,thectx.cols,thectx.rows);
    var slice = thectx.slider.value;
    var sliceSize = thectx.cols * thectx.rows;
    var sliceOffset = sliceSize * slice;

    var x = Math.floor(posx/scaleValue - translationX);
    var y = Math.floor(posy/scaleValue - translationY);
    var centerValue = thectx.typedData[sliceOffset + y*thectx.cols + x]


    var array = []

    for (var p=0; p<unseenRoi.data.length; p+=4){
        if (unseenRoi.data[p+3]>0){
            array.push(thectx.typedData[sliceOffset+p/4])
        }
    }

    div.innerHTML=("######################################");
    div.innerHTML+=("<br>")
    div.innerHTML+=("Values within pointer/ROI:");
    div.innerHTML+=("<br>")
    div.innerHTML+=("Minimum: "+String(minMaxArray(array)[0]));
    div.innerHTML+=("<br>")
    div.innerHTML+=("Maximum: "+String(minMaxArray(array)[1]));
    div.innerHTML+=("<br>")
    div.innerHTML+=("Average: "+String(meanOfArray(array)));
    div.innerHTML+=("<br>")
    div.innerHTML+=("Median: "+String(medianOfArray(array)));
    div.innerHTML+=("<br>")
    div.innerHTML+=("Standard deviation: "+String(stdOfArray(array)));
    div.innerHTML+=("<br>")
    div.innerHTML+=("Value of the central pixel: "+String(centerValue));
    div.innerHTML+=("<br>")
    div.innerHTML+=("######################################");

}

// globalCaliperVals = {
//     activated : false,
//     fromRow : 0,
//     fromCol : 0,
//     toRow : 0,
//     toCol : 0,
// }

function drawLineFuncLilSofieElisabeth(){

    let fromRow = globalCaliperVals.fromRow
    let fromCol = globalCaliperVals.fromCol
    let toRow = globalCaliperVals.toRow
    let toCol = globalCaliperVals.toCol

    var x_diff = Math.abs(fromCol-toCol)
    var y_diff = Math.abs(fromRow-toRow)
    var hypothenuse = Math.sqrt(x_diff**2+y_diff**2) * thectx.niftiHeader["pixDims"][1]
    upperLeftInfoBar.innerHTML = String(hypothenuse.toFixed(1)) + "  mm"

    let canvasWidth = vis_canvas.width
    let canvasHeight = vis_canvas.height
    uns_ctx_mask.clearRect(0, 0, canvasWidth, canvasHeight);
    //pr_ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    vis_ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    uns_ctx_mask.lineWidth = 1
    uns_ctx_mask.shadowColor = 'black';
    uns_ctx_mask.shadowBlur = 10
    uns_ctx_mask.beginPath();
    uns_ctx_mask.moveTo(fromCol, fromRow);
    uns_ctx_mask.lineTo(toCol, toRow);
    uns_ctx_mask.strokeStyle = "rgb(1,220,255)"
    uns_ctx_mask.stroke();
    //requestAnimationFrame(simpleDraw)
}
