//to do smaller:
//settings box
//show first total segmentation volume in calc volumes
//minus button to remove labels


//current priorities:

//1. ??
//2. to server interaction
//3. slice-to-slice
//4. fix ECR demo (find better example to open + add calc. axes)

//evt. server to upload corrections

//Musts before public:
//save nifti from dicom
//evt. fix nifti2
//MPR

//To fix:
//small: axes calculation - look at all outermost pixels


//fill automatically
//train model in-browser
//buttons, change bindings
//api to run model on server + log usage
//like "i", but for segmentation, both in current slice and 3d + volume + area
//add editable modelpredictionpercentage


//for fun:
//test preview of threshold on vis before pressing down

//design:
//OHIF!!!

//optimization:
//Create own draw binary circle function, evt. add alternatives

//User experience:
//Undo more moves
// let softSlice ={
//     draw : false
// }
// var startUpConditions ={}

// var selectedModel={
//     name : "none"
// }
// var modelPrediction
// var mirrorActivated = false
// var windowedImageDataPredicting = false
// var mousePos

// var DGInitialized = false
// var DGActivated = false
// var DLRunning = false
// var MPRActivated = false
// var thresholdPreview = true
// let deepGrowModel = {}
// deepGrowModel.name = "none"

function resize2DImageFromPrediction(modelPred, shape=[512,512,1]){
    //image in 1d becomes 2d image to known shape, resized, put back into 1d and sent back
    modelPred = tf.tensor(modelPred);
    modelPred = modelPred.reshape(shape);
    modelPred = tf.image.resizeNearestNeighbor(modelPred, [thectx.rows,thectx.cols]);
    modelPred = modelPred.flatten().dataSync();
    return modelPred
}

function finalizePrediction(){

    var slice = thectx.slider.value;
    var sliceOffset = thectx.sliceSize * slice;

    if (selectedModel.type=="multilabel" && !DGActivated){

        let totalMP = modelPrediction.length

        let outputLabels = selectedModel.outputs[0].shape[3]
        let predictionVols = []
        for (let l=0; l<outputLabels; l++){
            predictionVols[l] = new Float32Array(totalMP/outputLabels)
        }

        for (let p=0; p<totalMP; p++){
            let pMult = p*outputLabels
            for (let l=0; l<outputLabels; l++){
                predictionVols[l][p] = modelPrediction[pMult+l]
            }
        }

        for (let l=0; l<outputLabels; l++){
            predictionVols[l] = resize2DImageFromPrediction(predictionVols[l])
            predictionVols[l] = arrayTransformAuto(predictionVols[l], thectx.rows, thectx.cols, reverse=true)
            if (checkBoxValueCounter-1<outputLabels){
                addSegmentationLayer();
            }
        }

        let total = predictionVols[0].length
        let segData = thectx.segData

        if (selectedModel.name == "kneeDeep" && !DGActivated){
            //exception for kneedeep
            //first making one more color
            //buttonpress() now this is done at start, so you don't have to later
            //make label 4 unlocked by default, so other labels overwrite it

            /* unlockLabel(1)
            lockLabel(2)
            lockLabel(3)
            unlockLabel(4)
            unlockLabel(5) */

        }


        for (let l=0; l<selectedModel.ordering.length; l++){
            //prioritizing last labels if locked (if prediction is positive in multiple channels)

            let label = selectedModel.ordering[l]-1

            let predVol = predictionVols[label]
            let outputLabelNr = label+1

            for (var p=0; p<total; p++){

                if (predVol[p]>0.5){
                    //commenting because introducing ordering instead of lock status
                    /* var segValueOfVoxel = segData[sliceOffset+p]
                    if (segValueOfVoxel>0){
                        var lockedStatus = thectx.labels[segValueOfVoxel].locked
                        if (!lockedStatus){
                            segData[sliceOffset+p] = outputLabelNr
                        }
                    }
                    else{
                        segData[sliceOffset+p] = outputLabelNr
                    } */
                    segData[sliceOffset+p] = outputLabelNr
                }
            }

        }

        if (selectedModel.name == "kneeDeep" && !DGActivated){
            //exception for kneedeep
            for (var p=0; p<total; p++){
                /* if (segData[sliceOffset+p]==4){
                    segData[sliceOffset+p]=5
                } */
                if (segData[sliceOffset+p]==3){
                    segData[sliceOffset+p]=5
                }
            }
        }

        visualizeMaskData()
        draw(vis_canvas,posx, posy)
    
    }

    else if (selectedModel.name=="igor"){

        let totalMP = modelPrediction.length
        let groundGlass = new Float32Array(totalMP/3)
        let consolidation = new Float32Array(totalMP/3)
        let effusion = new Float32Array(totalMP/3)
        for (var p=0; p<totalMP; p++){
            let p3 = p*3
            groundGlass[p] = modelPrediction[p3]
            consolidation[p] = modelPrediction[p3+1]
            effusion[p] = modelPrediction[p3+2]
        }

/*         groundGlass = arrayTransformAuto(groundGlass, thectx.rows, thectx.cols, true)
        consolidation = arrayTransformAuto(consolidation, thectx.rows, thectx.cols, true)
        effusion = arrayTransformAuto(effusion, thectx.rows, thectx.cols, true) */

        groundGlass = resize2DImageFromPrediction(groundGlass)
        consolidation = resize2DImageFromPrediction(consolidation)
        effusion = resize2DImageFromPrediction(effusion)

        let total = groundGlass.length
        for (var p=0; p<total; p++){
            if (groundGlass[p]>0.5){
                var segValueOfVoxel = thectx.segData[sliceOffset+p]
                if (segValueOfVoxel>0){
                    var lockedStatus = thectx.labels[segValueOfVoxel].locked
                    if (!lockedStatus){
                        thectx.segData[sliceOffset+p] = 1
                    }
                }
                else{
                    thectx.segData[sliceOffset+p] = 1
                }
                //thectx.segData[sliceOffset+p] = thectx.labels.currentLabel
            }
            if (consolidation[p]>0.5){
                var segValueOfVoxel = thectx.segData[sliceOffset+p]
                if (segValueOfVoxel>0){
                    var lockedStatus = thectx.labels[segValueOfVoxel].locked
                    if (!lockedStatus){
                        thectx.segData[sliceOffset+p] = 2
                    }
                }
                else{
                    thectx.segData[sliceOffset+p] = 2
                }
                //thectx.segData[sliceOffset+p] = thectx.labels.currentLabel
            }
            if (effusion[p]>0.5){
                var segValueOfVoxel = thectx.segData[sliceOffset+p]
                if (segValueOfVoxel>0){
                    var lockedStatus = thectx.labels[segValueOfVoxel].locked
                    if (!lockedStatus){
                        thectx.segData[sliceOffset+p] = 3
                    }
                }
                else{
                    thectx.segData[sliceOffset+p] = 3
                }
                //thectx.segData[sliceOffset+p] = thectx.labels.currentLabel
            }
        }
        visualizeMaskData()
        draw(vis_canvas,posx, posy)
    
    }

    else{
        modelPrediction = arrayTransformAuto(modelPrediction, thectx.rows, thectx.cols, true)
        let total = modelPrediction.length
        for (var p=0; p<total; p++){
            if (modelPrediction[p]>0.5){
                var segValueOfVoxel = thectx.segData[sliceOffset+p]
                if (segValueOfVoxel>0){
                    var lockedStatus = thectx.labels[segValueOfVoxel].locked
                    if (!lockedStatus){
                        thectx.segData[sliceOffset+p] = thectx.labels.currentLabel
                    }
                }
                else{
                    thectx.segData[sliceOffset+p] = thectx.labels.currentLabel
                }
                //thectx.segData[sliceOffset+p] = thectx.labels.currentLabel
            }
            else{
                //could do dontOverwrite0s here
                //dontOverwrite0s means that a 0 prediction will not overwrite earlier positive prediction
                if (selectedModel.name!="kneeDeepGrade3"){
                    var segValueOfVoxel = thectx.segData[sliceOffset+p]
                    if (segValueOfVoxel>0){
                        var lockedStatus = thectx.labels[segValueOfVoxel].locked
                        if (!lockedStatus){
                            thectx.segData[sliceOffset+p] = 0
                        }
                    }
                }
            }
        }
        visualizeMaskData()
        draw(vis_canvas,posx, posy)
    }
}

function preprocess(img, norm=false){   
    // norm when img is from canvas (meaning it is normalized to 0-255)
    var tensor = 0

    if (norm){
        //convert the image data to a tensor 
        tensor =  tf.browser.fromPixels(img,1)
    }
    else{
        var slice = thectx.slider.value;
        var sliceSize = thectx.sliceSize;
        var sliceOffset = sliceSize * slice;
        var CurrentSliceRawData = thectx.typedData.slice(sliceOffset, sliceOffset+sliceSize);
        //CurrentSliceRawData = arrayFlipUpDown(CurrentSliceRawData,thectx.rows,thectx.cols)
        CurrentSliceRawData = arrayTransformAuto(CurrentSliceRawData, thectx.rows, thectx.cols, false)

        if (selectedModel.name == "CTSlToSlModel" && !DGActivated){
            //all the processing done inside here, including normalization
            return addTwoChannelsSlToSl(CurrentSliceRawData)
        }
        if (selectedModel.name == "ct_pancreas_2_5d" && !DGActivated){
            //all the processing done inside here, including normalization
            return prepareTensorsForSS(CurrentSliceRawData, 50, 0.1)
        }
        if (selectedModel.name == "ct_abdomen_spleen_2_5d" && !DGActivated){
            //all the processing done inside here, including normalization
            return prepareTensorsForSS(CurrentSliceRawData, 30, 0.25)
        }
        if (selectedModel.name == "CTLiverMeanSS" && !DGActivated){
            //all the processing done inside here, including normalization
            return prepareTensorsForSS(CurrentSliceRawData, 30, 0.25)
        }

        

        if (selectedModel.name == "ct_head_epidural_hematoma" && !DGActivated){
            CurrentSliceRawData = thresholdFunction(CurrentSliceRawData, 125, 0)
        }
        if (selectedModel.name == "ct_thorax_covid19" && !DGActivated){
            CurrentSliceRawData = thresholdFunction(CurrentSliceRawData, 300, -1024)
        }
        if (selectedModel.name == "igor" && !DGActivated){
            CurrentSliceRawData = thresholdFunction(CurrentSliceRawData, 500, -1500)
        }
        if (selectedModel.name == "ct_abdomen_liver_metastasis" && !DGActivated){
            CurrentSliceRawData = thresholdFunction(CurrentSliceRawData, 400, -200)
        }
        if (selectedModel.name == "ct_abdomen_liver_segments_5" && !DGActivated){
            CurrentSliceRawData = thresholdFunction(CurrentSliceRawData, 500, -500)
        }
        if (selectedModel.name == "ct_thorax_central_airways" && !DGActivated){
            CurrentSliceRawData = thresholdFunction(CurrentSliceRawData, 100, -1024)
        }
        if (selectedModel.name == "ct_thorax_lungs" && !DGActivated){
            CurrentSliceRawData = thresholdFunction(CurrentSliceRawData, 300, -1000)
        }
        if (deepGrowModel.name == "DGV2LymphNodeModel" && DGActivated){
            CurrentSliceRawData = thresholdFunction(CurrentSliceRawData, 200, -200)
        }
        if (deepGrowModel.name == "DGCTPancreas" && DGActivated){
            CurrentSliceRawData = thresholdFunction(CurrentSliceRawData, 400, -200)
        }
        if (deepGrowModel.name == "DGCTLiverSegments" && DGActivated){
            CurrentSliceRawData = thresholdFunction(CurrentSliceRawData, 500, -500)
        }
        if (deepGrowModel.name == "DGCTThorax" && DGActivated){
            CurrentSliceRawData = thresholdFunction(CurrentSliceRawData, 500, -1024)
        }
        if (deepGrowModel.name == "DGV2CTLiverTumorModel" && DGActivated){
            CurrentSliceRawData = thresholdFunction(CurrentSliceRawData, 200, -200)
        }
        

        try {
            tensor = tf.tensor(CurrentSliceRawData)
        }
        catch(error) {
            //this when MRI data
            CurrentSliceRawData = new Float32Array(CurrentSliceRawData)
            tensor = tf.tensor(CurrentSliceRawData)
        }
        tensor = tf.reshape(tensor, [thectx.rows,thectx.cols])
        tensor = tensor.expandDims(2)
    }

    //1ms until here
    
    if (tensor.shape[0]!=512 || tensor.shape[1]!=512){
        //if need to resize
        tensor = tf.image.resizeBilinear(tensor, [512, 512])
    }
    else if (selectedModel.name == "igor" && !DGActivated){
        tensor = tf.image.resizeBilinear(tensor, [256, 256])
    }

    // Normalize the image 
    if (norm){
        //if using windowed
        tensor = tf.mul(tensor, tf.scalar(intensDiv))
        tensor = tf.add(tensor, tf.scalar(intensBaseline))
        console.log("normalizing window")
    }

    else if (deepGrowModel.normalize == "CT" && DGActivated){
        tensor = tf.add(tensor, tf.scalar(535.7372827952495))
        tensor = tf.div(tensor, tf.scalar(492.83128067388367))
    }

    else if (selectedModel.name == "ct_head_epidural_hematoma" && !DGActivated){
        tensor = tf.add(tensor, tf.scalar(-10))
        tensor = tf.div(tensor, tf.scalar(30))
    }
    else if (selectedModel.name == "ct_thorax_covid19" && !DGActivated){
        tensor = tf.add(tensor, tf.scalar(535.7372827952495))
        tensor = tf.div(tensor, tf.scalar(492.83128067388367))
    }
    else if (selectedModel.name == "kneeDeep" && !DGActivated){
        //subtract mean, divide by std for slice
        tensor = tf.sub(tensor, tensor.mean())
        tensor = tf.div(tensor, tf.moments(tensor).variance.sqrt())
    }
    else if (selectedModel.name == "kneeDeepGrade3" && !DGActivated){
        //subtract mean, divide by std for slice
        tensor = tf.sub(tensor, tensor.mean())
        tensor = tf.div(tensor, tf.moments(tensor).variance.sqrt())
    }

    else if (selectedModel.name == "kneeDeepFat" && !DGActivated){
        //trained with scalars for mean and std
        tensor = tf.sub(tensor, tf.scalar(17))
        tensor = tf.div(tensor, tf.scalar(40))
    }
    else if (selectedModel.name == "mri_head_t2_flair_ms" && !DGActivated){
        tensor = tf.sub(tensor, tensor.mean())
        tensor = tf.div(tensor, tf.moments(tensor).variance.sqrt())
    }
    else if (selectedModel.name == "igor" && !DGActivated){
        tensor = tf.add(tensor, tf.scalar(445.2498673573911))
        tensor = tf.div(tensor, tf.scalar(498.8752600822467))
    }
    else if (selectedModel.name == "ct_abdomen_liver_metastasis" && !DGActivated){
        //no normalization
    }

    else if (selectedModel.name == "ct_abdomen_liver_segments_5" && !DGActivated){
        tensor = tf.add(tensor, tf.scalar(535.7372827952495))
        tensor = tf.div(tensor, tf.scalar(492.83128067388367))
    }

    else if (selectedModel.name == "ct_thorax_central_airways" && !DGActivated){
        tensor = tf.add(tensor, tf.scalar(535.7372827952495))
        tensor = tf.div(tensor, tf.scalar(492.83128067388367))
    }
    else if (selectedModel.name == "ct_thorax_lungs" && !DGActivated){
        tensor = tf.add(tensor, tf.scalar(535.7372827952495))
        tensor = tf.div(tensor, tf.scalar(492.83128067388367))
    }
    else if (selectedModel.name == "mri_head_t1_hippocampus" && !DGActivated){
        tensor = tf.sub(tensor, tensor.mean())
        tensor = tf.div(tensor, tf.moments(tensor).variance.sqrt())
    }
    

    else if ((selectedModel.name == "standard" && !DGActivated) || deepGrowModel.name == "DGStandard" || deepGrowModel.type == "DGV2"){
        //note that all DG v2s have this
        tensor = tf.add(tensor, tf.scalar(535.7372827952495))
        tensor = tf.div(tensor, tf.scalar(492.83128067388367))
    }

    else if (deepGrowModel.name == "DGMRIAbdOrg" && DGActivated){

        var mean = tensor.mean()
        tensor = tf.sub(tensor, mean)

        //from https://stackoverflow.com/questions/56943451/calculate-standard-deviation-in-tensorflowjs
        var std = tf.moments(tensor).variance.sqrt()
        tensor = tf.div(tensor, std)
    }



    //Add a dimension to get a batch shape 
    var batched = tensor.expandDims(0)

    //sometimes 20ms, usually under 5ms
    return batched
}



function selectCTSlToSlModel(){
    (async function () {
        selectedModel = await tf.loadLayersModel('models/CTSlToSl/model.json');
        selectedModelText.innerHTML = "CT slice-to-slice model loaded"
        selectedModel.name = "CTSlToSlModel";
        selectedModel.type = "slToSl";
    })();
}

function selectKneeDeepFatModel(){
    (async function () {
        selectedModel = await tf.loadLayersModel('models/kneeDeepFat/model.json');
        selectedModelText.innerHTML = "KneeDeep fett modell lastet inn"
        selectedModel.name = "kneeDeepFat";
        selectedModel.type = "multilabel";
        //ordering means from first to last, last overwriting previous 
        selectedModel.ordering = [1,2,3,4]
    })();
}

function selectKneeDeepModel(){
    (async function () {
        selectedModel = await tf.loadLayersModel('models/kneeDeepV3/model.json');
        selectedModelText.innerHTML = "KneeDeep vann modell lastet inn"
        selectedModel.name = "kneeDeep";
        selectedModel.type = "multilabel";
        //selectedModel.ordering = [4,1,2,3]
        selectedModel.ordering = [3,1,2]
    })();
}


function selectKneeDeepGrade3Model(){
    (async function () {
        selectedModel = await tf.loadLayersModel('models/kneeDeepGrade3/model.json');
        selectedModelText.innerHTML = "KneeDeep grad 3 modell lastet inn"
        selectedModel.name = "kneeDeepGrade3";
        //selectedModel.dontOverwrite0s = true
    })();
}

function selectKneeDeepGrade3Modelv2(){
    (async function () {
        selectedModel = await tf.loadLayersModel('models/kneeDeepGrade3v2/model.json');
        selectedModelText.innerHTML = "KneeDeep grad 3 modell v2 lastet inn"
        selectedModel.name = "kneeDeepGrade3";
        //selectedModel.dontOverwrite0s = true
    })();
}

function selectIgorModel(){
    (async function () {
        selectedModel = await tf.loadLayersModel('models/igor/model.json');
        selectedModelText.innerHTML = "Igor's model loaded"
        selectedModel.name = "igor";
        selectedModel.type = "multilabel";
    })();
}


// function selectCovid19Model(){
//     (async function () {
//         selectedModelText.innerHTML = "Loading of model started, please wait for this text to update."
//         selectedModel = await tf.loadLayersModel('models/covid19/model.json');
//         selectedModelText.innerHTML = "CT Thorax Covid-19 model loaded"
//         selectedModel.name = "covid19";
//         selectedModel.type = "multilabel";
//         selectedModel.ordering = [1,2,3]
//     })();
// }

// function selectCerebellarModel(){
//     (async function () {
//         selectedModelText.innerHTML = "Loading of model started, please wait for this text to update."
//         selectedModel = await tf.loadLayersModel('models/cerebellumModel/model.json');
//         selectedModelText.innerHTML = "MRI T2 Cerebellar 2d model loaded"
//         selectedModel.name = "standard";
//     })();
// }
// function selectHippocampusModel(){
//     (async function () {
//         selectedModelText.innerHTML = "Loading of model started, please wait for this text to update."
//         selectedModel = await tf.loadLayersModel('models/hippocampus/model.json');
//         selectedModelText.innerHTML = "MRI T1 Hippocampus 2d model loaded"
//         selectedModel.name = "hippocampusModel";
//     })();
// }


// function selectCTLiverMetsModel(){
//     (async function () {
//         selectedModelText.innerHTML = "Loading of model started, please wait for this text to update."
//         selectedModel = await tf.loadLayersModel('models/CTLiverMetsModel/model.json');
//         selectedModelText.innerHTML = "CT Liver Mets 2d model loaded"
//         selectedModel.name = "CTLiverMetsModel";
//     })();
// }
function selectPonsModel(){
    (async function () {
        selectedModel = await tf.loadLayersModel('models/ponsModel/model.json');
        selectedModelText.innerHTML = "MRI T2 Pons 2d model loaded"
        selectedModel.name = "standard";
    })();
}
// function selectMSModel(){
//     (async function () {
//         selectedModelText.innerHTML = "Loading of model started, please wait for this text to update."
//         selectedModel = await tf.loadLayersModel('models/MS/model.json');
//         selectedModelText.innerHTML = "MRI T2 Flair Multipe Sclerosis 2d model loaded"
//         selectedModel.name = "MS";
//     })();
// }
// function selectCTLiverModel(){
//     (async function () {
//         selectedModelText.innerHTML = "Loading of model started, please wait for this text to update."
//         selectedModel = await tf.loadLayersModel('models/CTLiverModel/model.json');
//         selectedModelText.innerHTML = "CT Liver 2d model loaded"
//         selectedModel.name = "standard";
//     })();
// }

// function selectCTLiver5SegModel(){
//     (async function () {
//         selectedModelText.innerHTML = "Loading of model started, please wait for this text to update."
//         selectedModel = await tf.loadLayersModel('models/CTLiverSegments5/model.json');
//         selectedModelText.innerHTML = "CT 5 liversegments 2d model loaded"
//         selectedModel.name = "CTLiverSegments5";
//         selectedModel.type = "multilabel"
//         selectedModel.ordering = [5,2,3,4,1]
//     })();
// }

// function selectCTPancreasModel(){
//     (async function () {
//         selectedModelText.innerHTML = "Loading of model started, please wait for this text to update."
//         selectedModel = await tf.loadLayersModel('models/CTPancreasMeanSS/model.json');
//         selectedModelText.innerHTML = "CT Pancreas 2,5d model loaded"
//         selectedModel.name = "CTPancreasMeanSS";
//     })();
// }

// function selectCTSpleenModel(){
//     (async function () {
//         selectedModelText.innerHTML = "Loading of model started, please wait for this text to update."
//         selectedModel = await tf.loadLayersModel('models/CTSpleenMeanSS/model.json');
//         selectedModelText.innerHTML = "CT Spleen 2,5d model loaded"
//         selectedModel.name = "CTSpleenMeanSS";
//     })();
// }
// function selectCTLiverSSModel(){
//     (async function () {
//         selectedModelText.innerHTML = "Loading of model started, please wait for this text to update."
//         selectedModel = await tf.loadLayersModel('models/CTLiverSS/model.json');
//         selectedModelText.innerHTML = "CT Liver 2.5d model loaded"
//         selectedModel.name = "CTLiverMeanSS";
//     })();
// }
// function selectCTKidneyLeftSSModel(){
//     (async function () {
//         selectedModelText.innerHTML = "Loading of model started, please wait for this text to update."
//         selectedModel = await tf.loadLayersModel('models/CTKidneyLeftSS/model.json');
//         selectedModelText.innerHTML = "CT left kidney 2.5d model loaded"
//         selectedModel.name = "CTLiverMeanSS"; //to not create new processing pipeline
//     })();
// }
// function selectCTKidneyRightSSModel(){
//     (async function () {
//         selectedModelText.innerHTML = "Loading of model started, please wait for this text to update."
//         selectedModel = await tf.loadLayersModel('models/CTKidneyRightSS/model.json');
//         selectedModelText.innerHTML = "CT right kidney 2.5d model loaded"
//         selectedModel.name = "CTLiverMeanSS"; //to not create new processing pipeline
//     })();
// }

// function selectCTVentriclesModel(){
//     (async function () {
//         selectedModelText.innerHTML = "Loading of model started, please wait for this text to update."
//         selectedModel = await tf.loadLayersModel('models/CTVentriclesModel/model.json');
//         selectedModelText.innerHTML = "CT Brain ventricles 2d model loaded"
//         selectedModel.name = "standard";
//     })();
// }
// function selectCTBrainHematomaModel(){
//     (async function () {
//         selectedModelText.innerHTML = "Loading of model started, please wait for this text to update."
//         selectedModel = await tf.loadLayersModel('models/CTBrainHematomaModel/model.json');
//         selectedModel.name = "CTBrainHematomaModel";
//         selectedModelText.innerHTML = "CT Brain hematoma 2d model loaded";
//     })();
// }
// function selectCTBronchiModel(){
//     (async function () {
//         selectedModelText.innerHTML = "Loading of model started, please wait for this text to update."
//         selectedModel = await tf.loadLayersModel('models/CTBronchiModel/model.json');
//         selectedModel.name = "CTBronchiModel";
//         selectedModelText.innerHTML = "CT Thorax central airways model loaded";
//     })();
// }
// function selectCTLungsModel(){
//     (async function () {
//         selectedModelText.innerHTML = "Loading of model started, please wait for this text to update."
//         selectedModel = await tf.loadLayersModel('models/CTLungs/model.json');
//         selectedModel.name = "CTLungsModel";
//         selectedModelText.innerHTML = "CT Thorax lungs model loaded";
//     })();
// }


function selectDeepGrow(){
    (async function () {
        deepGrowModel = await tf.loadLayersModel('models/deepGrowModel/model.json');
        deepGrowModel.name = "DGStandard";
        deepGrowModel.normalize = "standard"
        deepGrowModel.status = "none";
        deepGrowPreModel = false
    })();
}

function selectDGCTThorax(){
    (async function () {
        deepGrowModel = await tf.loadLayersModel('models/DGCTThorax/model.json');
        deepGrowModel.name = "DGCTThorax";
        deepGrowModel.normalize = "CT"
        deepGrowModel.status = "none";
        deepGrowPreModel = false
    })();
}

function selectDGCTPancreas(){
    (async function () {
        deepGrowModel = await tf.loadLayersModel('models/DGCTPancreas/model.json');
        deepGrowModel.name = "DGCTPancreas";
        deepGrowModel.normalize = "CT"
        deepGrowModel.status = "none";
        deepGrowPreModel = false
    })();
}

// function selectDGLiverSegments(){
//     (async function () {
//         selectedDGModelText.innerHTML = "Loading of model started, please wait for this text to update."
//         deepGrowModel = await tf.loadLayersModel('models/DGCTLiverSegments/model.json');
//         deepGrowModel.name = "DGCTLiverSegments";
//         deepGrowModel.normalize = "CT"
//         deepGrowModel.status = "none";
//         deepGrowPreModel = false
//         selectedDGModelText.innerHTML = "DeepGrow CT liver segments model loaded"
//     })();
// }




function selectDGMRIAbdOrg(){
    (async function () {
        deepGrowModel = await tf.loadLayersModel('models/DGMRIAbdOrg/model.json');
        deepGrowModel.name = "DGMRIAbdOrg";
        deepGrowModel.normalize = "MRI"
        deepGrowModel.status = "none";
        deepGrowPreModel = false
    })();
}


function selectDGProstateModel(){
    (async function () {
        deepGrowModel = await tf.loadLayersModel('models/DGProstateModel/model.json');
        deepGrowModel.name = "DGStandard";
        deepGrowModel.normalize = "standard"
        deepGrowModel.status = "none";
        deepGrowPreModel = false
    })();
}

function selectDGV2LymphNodes(){
    (async function () {
        deepGrowModel = await tf.loadLayersModel('models/DGV2LymphNodeModel/model.json');
        deepGrowModel.name = "DGV2LymphNodeModel";
        deepGrowModel.normalize = "standard"
        deepGrowModel.type = "DGV2";
        deepGrowModel.status = "first";
        deepGrowPreModel = await tf.loadLayersModel('models/DGV2LymphNodePreModel/model.json');
        deepGrowPreModel.premodel = true
    })();
}

function selectDGV2CTLiverTumorModel(){
    (async function () {
        deepGrowModel = await tf.loadLayersModel('models/DGCTLiverTumorGrowingModel/model.json');
        deepGrowModel.name = "DGV2CTLiverTumorModel";
        deepGrowModel.normalize = "standard"
        deepGrowModel.type = "DGV2";
        deepGrowModel.status = "first";
        deepGrowPreModel = await tf.loadLayersModel('models/DGCTLiverTumorPreModel/model.json');
        deepGrowPreModel.premodel = true
    })();
}

function addSecondChannelDG(ch0){
    //function gets channel 0, which is the image
    //it then creates a new channel using DG.temp and sets it as channel 1

    var ch1 = new Float32Array(thectx.DG.temp)
    
    ch1 = arrayTransformAuto(ch1, thectx.rows, thectx.cols, false)

    ch1 = tf.tensor(ch1)
    ch1 = tf.reshape(ch1, [thectx.rows, thectx.cols])
    ch1 = ch1.expandDims(2)

    if(!(ch1.shape[0]==512 && ch1.shape[1]==512)){
        ch1 = tf.image.resizeBilinear(ch1, [512, 512]).toFloat()
    }

    ch1 = ch1.expandDims(0)
    var bothChannels = ch0.concat(ch1, 3)
    
    return bothChannels
}

function prepareTensorsForSS(ch0, th, r){

    //Can change thickness and ratio, but should add changing of:
    //threshold, sumType, mean, std (evt. MRI mean and std)

    //ch0 = current slice
    //ch1 = up
    //ch2 = down

    // 0 threshold ch0
    let ch1, ch2, threeChannels

    ch0 = thresholdFunction(ch0, 500, -400)

    //1. get soft slice data
    softSlice.thickness = th
    softSlice.ratio = r
    softSlice.type = "up"
    softSlice.centerPoint = 0
    softSlice.lThr = -400
    softSlice.uThr = 500
    softSlice.sumType = "mean"

    ch1 = softSlice.createOneSlice()
    softSlice.type = "down"
    ch2 = softSlice.createOneSlice()

    //2. run arrayTransformAuto (to fix rotation/mirroring, only on ss data)
    ch1 = arrayTransformAuto(ch1, thectx.rows, thectx.cols, false)
    ch2 = arrayTransformAuto(ch2, thectx.rows, thectx.cols, false)

    //3. reshape and extend last dimensions, like function below
    ch0 = new Float32Array(ch0)
    ch0 = tf.tensor(ch0)
    ch0 = tf.reshape(ch0, [thectx.rows, thectx.cols])
    ch0 = ch0.expandDims(2)

    ch1 = tf.tensor(ch1)
    ch1 = tf.reshape(ch1, [thectx.rows, thectx.cols])
    ch1 = ch1.expandDims(2)

    ch2 = tf.tensor(ch2)
    ch2 = tf.reshape(ch2, [thectx.rows, thectx.cols])
    ch2 = ch2.expandDims(2)

    //resize if needed
    if(!(ch1.shape[0]==512 && ch1.shape[1]==512)){
        ch0 = tf.image.resizeBilinear(ch0, [512, 512]).toFloat()
        ch1 = tf.image.resizeBilinear(ch1, [512, 512]).toFloat()
        ch2 = tf.image.resizeBilinear(ch2, [512, 512]).toFloat()
    }

    //extending first dimensions
    ch0 = ch0.expandDims(0)
    ch1 = ch1.expandDims(0)
    ch2 = ch2.expandDims(0)

    //7. put them together
    threeChannels = ch0.concat(ch1, 3)
    threeChannels = threeChannels.concat(ch2, 3)
    //8. mean and std normalization
    threeChannels = tf.sub(threeChannels, -196)
    threeChannels = tf.div(threeChannels, 250)
    //9. return threeChannels

    return threeChannels
}

function addTwoChannelsSlToSl(ch0){

    //to find correct data
    var slice = thectx.slider.value;
    var sliceSize = thectx.sliceSize;
    var sliceOffset = sliceSize * slice;
    let k = selectedModel.neighborSlice
    let threeChannels, ch1, ch2

    //takes out the image to channel 1
    ch1 = new Float32Array(thectx.typedData.slice(sliceOffset+k*sliceSize, sliceOffset+sliceSize+k*sliceSize));
    ch1 = arrayTransformAuto(ch1, thectx.rows, thectx.cols, false)

    //takes out the mask of current image to channel 2
    ch2 = new Float32Array(thectx.segData.slice(sliceOffset+k*sliceSize, sliceOffset+sliceSize+k*sliceSize));
    
    //takes out only the current label
    let total = ch2.length
    let currentLabel = thectx.labels.currentLabel
    for (var i = 0; i < total; i++) { 
        if (ch2[i]!=0){
            if (ch2[i]==currentLabel){
                ch2[i] = 1
            }
            else{
                ch2[i] = 0
            }
        }
    }
    ch2 = arrayTransformAuto(ch2, thectx.rows, thectx.cols, false)


    //reshaping and extending last dimensions
    ch0 = new Float32Array(ch0)
    ch0 = tf.tensor(ch0)
    ch0 = tf.reshape(ch0, [thectx.rows, thectx.cols])
    ch0 = ch0.expandDims(2)

    ch1 = tf.tensor(ch1)
    ch1 = tf.reshape(ch1, [thectx.rows, thectx.cols])
    ch1 = ch1.expandDims(2)

    ch2 = tf.tensor(ch2)
    ch2 = tf.reshape(ch2, [thectx.rows, thectx.cols])
    ch2 = ch2.expandDims(2)

    //resize if needed
    if(!(ch1.shape[0]==512 && ch1.shape[1]==512)){
        ch0 = tf.image.resizeBilinear(ch0, [512, 512]).toFloat()
        ch1 = tf.image.resizeBilinear(ch1, [512, 512]).toFloat()
        ch2 = tf.image.resizeBilinear(ch2, [512, 512]).toFloat()
    }

    //extending first dimensions
    ch0 = ch0.expandDims(0)
    ch1 = ch1.expandDims(0)
    ch2 = ch2.expandDims(0)

    //mean and std normalization
    var mean = ch0.mean()
    ch0 = tf.sub(ch0, mean)
    var std = tf.moments(ch0).variance.sqrt()
    ch0 = tf.div(ch0, std)
    var mean = ch1.mean()
    ch1 = tf.sub(ch1, mean)
    var std = tf.moments(ch1).variance.sqrt()
    ch1 = tf.div(ch1, std)

    //putting it all together
    threeChannels = ch0.concat(ch1, 3)
    threeChannels = threeChannels.concat(ch2, 3)

    return threeChannels
}

async function predictCurrentSlice(model, norm=false, sync=true, DGActivated=false){
    DLRunning = true;

    //commented times spent on 1 DG prediction on my laptop
    let imageData = uns_ctx.getImageData(0,0,thectx.cols,thectx.rows);
    let preProcessedImage = preprocess(imageData, norm=norm);
    //5 ms

    if (DGActivated){
        preProcessedImage = addSecondChannelDG(preProcessedImage);
        //~5ms
    }

    //runs always synchronous, seems better now
    modelPrediction = model.predict(preProcessedImage).flatten().dataSync()
    if (modelPrediction.length != thectx.sliceSize){
        //exception for multilabel
        if (selectedModel.type!= "multilabel"){
            modelPrediction = tf.tensor(modelPrediction);
            modelPrediction = modelPrediction.reshape([512,512,1]);
            modelPrediction = tf.image.resizeNearestNeighbor(modelPrediction, [thectx.rows,thectx.cols]);
            modelPrediction = modelPrediction.flatten().dataSync();
        }
    }

    if (model.premodel){
        var total = 0
        for (var i = 0; i < modelPrediction.length; i++) { 
            total += modelPrediction[i];
        }
        sizeOfCircle = Math.sqrt(Math.sqrt(total))-1
        if (sizeOfCircle<0.5){
            sizeOfCircle=0.5
        }
        DLRunning = false

        //overriding drawingNow, else it would not draw as this function is
        //called from within draw.
        drawingNow = false
        draw(vis_canvas, posx, posy)
    }

    else{
        finalizePrediction()
        setTimeout(function(){
            DLRunning = false
        },0)
    }

}

function resetPointerSize(){
    if (!DGInitialized){
        sizeOfCircle = 20
        document.getElementById("pointerSizeText").value = 20;
        changePointerSize()
    }
}

function resetMaskOpacity(){
    document.querySelector("#pr_canvas").style.opacity = 0.7
    document.getElementById("maskOpacityText").value = 0.7;
    draw(vis_canvas, posx, posy)
}

// var zoomingAct = false
// var resizingAct = false
// var refreshIntervalId
// var startTime
// var sizeOfCircle = document.getElementById("pointerSizeText").value;

// var upperThreshold = 10000
// var lowerThreshold = -10000
// var thresholdActivated = document.getElementById("threshChBox").checked;
// var interpolActive = document.getElementById("interpolChBox").checked;
// var fluidPointActive = document.getElementById("fluidPointChBox").checked;
// var pixelValShowAct = document.getElementById("pixelValChBox").checked;
// var segVolumeShowAct = document.getElementById("segVolumeChBox").checked;



function changeInterpolationAct(newValue){
    interpolActive = newValue; //document.getElementById("interpolChBox").checked;
    if (interpolActive){
        bg_canvas.style.imageRendering = "auto"
    }
    else{
        bg_canvas.style.imageRendering = "pixelated"
    }
    drawCanvas(thectx)
}
function changeFluidPointerAct(newValue){
    fluidPointActive = newValue; //document.getElementById("fluidPointChBox").checked;
    draw(vis_canvas, posx, posy);
}
function changePixValAct(newValue){
    pixelValShowAct = newValue; //pixelValShowAct = document.getElementById("pixelValChBox").checked;
    if (!pixelValShowAct) upperLeftInfoBar.innerHTML = " ";
    draw(vis_canvas, posx, posy)
}
function changeSegVolumeShow(newValue){
    //pretty ugly...
    segVolumeShowAct = newValue; //document.getElementById("segVolumeChBox").checked;
    if (segVolumeShowAct) {
        var upperLeftInfoBar = document.getElementById("upperLeftInfoBar");
        var volumeOneVoxel=thectx.niftiHeader["pixDims"][1]*thectx.niftiHeader["pixDims"][2]*thectx.niftiHeader["pixDims"][3]
        var sumpixels = 0
        var total = thectx.segData.length
        var segData = thectx.segData
        for (var counter=0; counter < total; counter++){
            if (segData[counter]>0){
                sumpixels+=1
            }
        }
        upperLeftInfoBar.innerHTML= "Segmented voxels = " + String(sumpixels) + " <br> Volume = " + String(Math.round(sumpixels*volumeOneVoxel)/1000)+ " ml"
    }
    else{
        var upperLeftInfoBar = document.getElementById("upperLeftInfoBar");
        upperLeftInfoBar.innerHTML = " ";
    }
    draw(vis_canvas, posx, posy)
}
function changeThresh(){
    thresholdActivated = document.getElementById("threshChBox").checked;
    lowerThreshold = parseFloat(document.getElementById("minThrText").value);
    upperThreshold = parseFloat(document.getElementById("maxThrText").value);
    requestAnimationFrame(simpleDraw)
}
function changePointerSize(){
    if ((!DGInitialized) || (deepGrowModel.type == "DGV2")){
        sizeOfCircle = document.getElementById("pointerSizeText").value;
        draw(vis_canvas, posx, posy)
    }
}

function changeMaskOpacity(){
    document.querySelector("#pr_canvas").style.opacity = document.getElementById("maskOpacityText").value
    draw(vis_canvas, posx, posy)
}

// var predictionCanvasOpacity = 0.7;
// document.querySelector("#pr_canvas").style.opacity = predictionCanvasOpacity;

// var translateActivated = false;
// var scaleValue = 1;
// var translationX = 0;
// var translationY = 0;
// var rotationCSS = 0;

// var intensBaseline = 0;
// var intensDiv = 5;
// var windowingActivated = false;
// var historyPosx, historyPosy;
// var posx=-1000, posy=-1000;

// var drawActivated = false;
// var eraseActivated = false;

// var mouse_over_canvas = false;

// var thectx = {
//     labels: {
//         currentLabel : 1,
//         vis : {
//             colormap : [1,220,255],
//             opacity : parseInt(255*0.3)
//         },
//         dgPos : {
//             colormap : [1, 100, 0],
//             opacity : parseInt(255*0.3)
//         },
//         dgNeg : {
//             colormap : [200, 1, 0],
//             opacity : parseInt(255*0.3)
//         },
//         1 : {
//             colormap : [50,80,170],
//             opacity : 255,
//             locked : false
//         },
//     },

//     keyCodes: {

//         increaseMaskOpacity : "d",
//         decreaseMaskOpacity : "a",
//         increasePointerOpacity : "D",
//         decreasePointerOpacity : "A",
        
//         increasePointerSize : "w",
//         decreasePointerSize : "s",

//         hideShowMask : "f",
//         DGOnOff : "g",

//         resetTransform : "r",
//         fillSegment2d : "<",

//         undo : "z",

//     },

//     startTime : Date.now(),
//     segData : new Uint8Array(512*512).fill(0),
//     slider : {value : parseInt(0)},
//     rows:512,
//     cols:512,
//     sliceSize:512*512,
// };

// var origMousePos={};
// //var temp_data;
// var temp_nii_header;

// var uns_canvas = document.getElementById("UnseenCanvas");
// var uns_ctx = uns_canvas.getContext("2d");

// var uns_canvas_thr = document.getElementById("UnseenCanvasThr");
// var uns_ctx_thr = uns_canvas_thr.getContext("2d");

// var uns_canvas_mask = document.getElementById("UnseenCanvasMask");
// var uns_ctx_mask = uns_canvas_mask.getContext("2d");

// var uns_canvas_vis = document.getElementById("UnseenCanvasVis");
// var uns_ctx_vis = uns_canvas_vis.getContext("2d");

// var bg_canvas = document.getElementById("bg_canvas");
// var bg_ctx = bg_canvas.getContext("2d");

// var pr_canvas = document.getElementById("pr_canvas");
// var pr_ctx = pr_canvas.getContext("2d");

// var vis_canvas = document.getElementById('vis_canvas');
// var vis_ctx = vis_canvas.getContext("2d");


//changed following line from vis_canvas to document
//document.addEventListener('contextmenu', evt => evt.preventDefault());

//document.getElementById( "vis_canvas" ).onmousedown = function(e) { if (e.button === 1) return false; }


// vis_canvas.addEventListener('mousedown', function(evt){
//     evt.preventDefault()

//     mousePos = getMousePos(vis_canvas, evt);
//     posx = mousePos.x;
//     posy = mousePos.y;

//     if (quizMode){
//         quizGuess(posx, posy)
//         return
//     }

//  /*    if (evt.pointerType!="mouse"){
//         //making it not draw line to new touch position
//         mousePos = getMousePos(vis_canvas, evt)
//         let posXLocal = mousePos["x"]/scaleValue - translationX;
//         let posYLocal = mousePos["y"]/scaleValue - translationY;

//         drawingLine.fromX = posXLocal
//         drawingLine.fromY = posYLocal

//         //if fill activated
//         let buttonFillColor = document.getElementById("buttonFillColor")
//         let fillstatus = buttonFillColor.innerText
//         if (fillstatus=="Fill activated"){

//             fillColorFromMousePos()
//             drawCanvas(thectx)
//             buttonFillColor.innerHTML="Activate fill"
//             return
//         }

//     } */




//     if (MPRActivated){
//         return
//     }

    
//     if (evt.button!=1 && thectx.memorySeg){
//         memorizeSlice()
//     }

//     if (evt.button == 0 && evt.ctrlKey){
//         //activate moving/translation
//         //vis_canvas.requestPointerLock()
//         translateActivated = true;
//         var mousePos = getMousePos(vis_canvas, evt);


//         historyPosx = mousePos.x;
//         historyPosy = mousePos.y;
//     }

//     else if (evt.button == 0 && !evt.ctrlKey){
//         var mousePos = getMousePos(vis_canvas, evt);
//         var posx = mousePos.x;
//         var posy = mousePos.y;

//         if (DGInitialized){
//             DGActivated = true;
//             thectx.DG.positive = true;
//             sizeOfCircle=5*(thectx.cols/512)
//         }
//         else{
//             drawActivated = true;
//         }
//         draw(vis_canvas, posx, posy);
//     }
    
//     else if (evt.button == 1){
//         vis_canvas.requestPointerLock()
//         windowingActivated = true;
//         var mousePos = getMousePos(vis_canvas, evt);
//         historyPosx = mousePos.rX;
//         historyPosy = mousePos.rY;
//     }

//     else if (evt.button == 2 && evt.ctrlKey){
//         vis_canvas.requestPointerLock()
//         zoomingAct = true;
//         var mousePos = getMousePos(vis_canvas, evt);
//         historyPosx = mousePos.rX;
//         historyPosy = mousePos.rY;
//         origMousePos["x"] = mousePos.rX;
//         origMousePos["y"] = mousePos.rY;
//     }

//     else if (evt.button == 2 && !evt.ctrlKey){

//         var mousePos = getMousePos(vis_canvas, evt);
//         var posx = mousePos.x;
//         var posy = mousePos.y;

//         if (DGInitialized){
//             DGActivated = true;
//             thectx.DG.positive = false;
//         }
//         else{
//             eraseActivated = true;
//             drawActivated = true;
//         }
//         draw(vis_canvas, posx, posy);
//     }
// });


// vis_canvas.addEventListener('wheel', mouseWheel);
// window.addEventListener('mouseup', function(evt){

//     document.exitPointerLock()

//     drawActivated = false;
//     eraseActivated = false;
//     windowingActivated = false;
//     translateActivated = false;
//     zoomingAct = false;

//     if ((DGInitialized && !evt.ctrlKey) && (mouse_over_canvas && evt.button!=1)){
//         if (deepGrowModel.type == "DGV2") {
//             setTimeout(function(){
//                 deepGrowModel.status = "first"
//             },0)
//         }

//         setTimeout(function(){
//             DGActivated = false
//             var slice = thectx.slider.value;
//             var sliceSize = thectx.sliceSize;
//             var sliceOffset = sliceSize * slice;
//             for (var p=0; p<sliceSize; p++){
//                 thectx.DG.full[sliceOffset+p] = thectx.DG.temp[p]
//             }
//             thectx.DG.positive=true

//         },0)

//     }

// })

// vis_canvas.addEventListener('mousemove', function(evt){
//     mouse_over_canvas = true;
    
//     if (MPRActivated){
//         return
//     }

//     //console.log(evt)

    
//     mousePos = getMousePos(vis_canvas, evt);
//     posx = mousePos.x;
//     posy = mousePos.y;

//     if (translateActivated) {

//         //var ratioSizesX = thectx.canvas.width/thectx.cols
//         //var ratioSizesY = thectx.canvas.height/thectx.rows

//         //var changeX = evt.movementX/ratioSizesX;
//         //var changeY = evt.movementY/ratioSizesY;

//         //translationX += changeX/scaleValue;
//         //translationY += changeY/scaleValue;

//         var changeX = mousePos.x-historyPosx;
//         var changeY = mousePos.y-historyPosy;

//         translationX += changeX/scaleValue;
//         translationY += changeY/scaleValue;

//         requestAnimationFrame(simpleDrawCanvas);
//         historyPosx = mousePos.x
//         historyPosy = mousePos.y
//     }

//     else if (windowingActivated) {

//         var changeX = evt.movementX;
//         var changeY = evt.movementY;

//         var windowWidth = intensDiv*255
//         var windowLevel = intensBaseline+(windowWidth/2)

//         windowWidth += changeX*windowWidth*0.0006
//         windowLevel -= changeY*0.3
//         //console.log(windowWidth, windowLevel)
        
//         intensDiv = windowWidth/255
//         intensBaseline = windowLevel-(windowWidth/2)

//         /* intensDiv/=1+changeY/300;
//         intensBaseline-=changeX/2; */ 

//         requestAnimationFrame(simpleDrawCanvas)
//     }

//     else if (zoomingAct) {
//         var changeY = evt.movementY/3;

//         var scaleValueOld = scaleValue;
        
//         scaleValue*=1-changeY/75;
//         if (scaleValue<0.1){scaleValue = 0.1};
//         if (scaleValue>1000){scaleValue = 1000};
        
//         translationX -= origMousePos["x"] * (1/scaleValueOld-1/scaleValue);
//         translationY -= origMousePos["y"] * (1/scaleValueOld-1/scaleValue);
        
//         //historyPosy = mousePos.rY
//         requestAnimationFrame(simpleDrawCanvas);

//     }

//     else if (!DLRunning){
//         requestAnimationFrame(simpleDraw);
//     }

// })
function simpleDraw(){
    draw(vis_canvas, posx, posy)
}
function simpleDrawCanvas(){
    drawCanvas(thectx)
}

// window.addEventListener('mouseleave', mouseLeaves);

// vis_canvas.addEventListener('mouseleave', function(){mouse_over_canvas=false});


function hideShowMask(){
    var currentCanvasOpacity = document.querySelector("#pr_canvas").style.opacity
    if (currentCanvasOpacity > 0) {
        predictionCanvasOpacity = currentCanvasOpacity
        document.querySelector("#pr_canvas").style.opacity = 0;
        document.getElementById("maskOpacityText").value = 0;
    }
    else{
        document.querySelector("#pr_canvas").style.opacity = predictionCanvasOpacity;
        document.getElementById("maskOpacityText").value = predictionCanvasOpacity;
    }
}


// window.addEventListener('keydown', function(evt){
//     if (mouse_over_canvas){
//         evt.preventDefault()
//     }
//     if (MPRActivated){
//         return
//     }
//     if (mouse_over_canvas && (evt.key == "ArrowRight")){

//         windowingActivated = !windowingActivated

//         if (windowingActivated){
//             vis_canvas.requestPointerLock()
//             windowingActivated = true;
//             let mousePos = getMousePos(vis_canvas, evt);
//             historyPosx = mousePos.rX;
//             historyPosy = mousePos.rY;
//         }
//         else{
//             windowingActivated = false
//             document.exitPointerLock()
//         }
//     }

//     if (mouse_over_canvas && (evt.key == "Delete" || evt.keyCode == 8)){
//         var slice = thectx.slider.value;
//         var sliceSize = thectx.sliceSize;
//         var sliceOffset = sliceSize * slice;

//         try{
//             for (var p=0; p<sliceSize; p++){
//                 var value = thectx.DG.full[sliceOffset+p]
//                 if (value!=0){
//                     thectx.DG.full[sliceOffset+p] = 0
//                 }   
//             }
//         }catch{}

//         for (var p=0; p<sliceSize; p++){
//             var value = thectx.segData[sliceOffset+p]
//             if (value!=0){
//                 var segValueOfVoxel = thectx.segData[sliceOffset+p]
//                 if (segValueOfVoxel>0){
//                     var lockedStatus = thectx.labels[segValueOfVoxel].locked
//                     if (!lockedStatus){
//                         thectx.segData[sliceOffset+p] = 0
//                     }
//                 }
//             }
//         }
//         visualizeMaskData()
//         draw(vis_canvas, posx, posy);
//     }
//     if (evt.key == "Enter"){
//         console.log("If only Halldor could make it save correct for all types of niftis");
//     }

//     if ((evt.key == "w" || evt.key == "w".toUpperCase()) && ((!DGInitialized) || (deepGrowModel.type == "DGV2"))){
       
//         if (!resizingAct){
//             startTime = Date.now()
//             resizingAct = true

//             if (!drawingNow){
//                 requestAnimationFrame(resizingPointerAnimationGrow);
//             }
//         }
//         else{return}
//     }
//     if ((evt.key == "s" || evt.key == "S") && ((!DGInitialized) || (deepGrowModel.type == "DGV2"))){
//         if (!resizingAct){
//             startTime = Date.now()
//             resizingAct = true
//             if (!drawingNow){
//                 requestAnimationFrame(resizingPointerAnimationShrink);
//             }
//         }
//         else{return}
//     }
//     if ((evt.key == "q") || (evt.key == "Q")){
//         var rememberLabel = thectx.labels.currentLabel
//         if (thectx.labels.currentLabel>1){
//             activateOtherLabelDiv(thectx.labels.currentLabel-1)
//         }

//         try{thectx.DG.full.fill(0)}catch{}
//         if (!evt.shiftKey){
//             lockLabel(rememberLabel)
//         }
//         unlockLabel(thectx.labels.currentLabel)
//         draw(vis_canvas, posx, posy);
//     }
//     if ((evt.key == "e") || (evt.key == "E")){
//         var rememberLabel = thectx.labels.currentLabel

//         if (thectx.labels.currentLabel<checkBoxValueCounter-1){
//             activateOtherLabelDiv(thectx.labels.currentLabel+1)
//         }
//         else{
//             try{
//                 addSegmentationLayer();
//                 activateOtherLabelDiv(checkBoxValueCounter-1)
//             }
//             catch(err){console.log(err)}
//         }
//         try{thectx.DG.full.fill(0)}catch{}
//         if (!evt.shiftKey){
//             lockLabel(rememberLabel)
//         }
//         unlockLabel(thectx.labels.currentLabel)
//         draw(vis_canvas, posx, posy);
//     }
//     if (evt.key == thectx.keyCodes.undo && evt.ctrlKey == true){

//         var slice = thectx.slider.value;
//         var sliceSize = thectx.sliceSize;
//         var sliceOffset = sliceSize * slice;
    
//         for (var p=0; p<thectx.memorySeg.length; p+=1){
//             thectx.segData[sliceOffset+p] = thectx.memorySeg[p]
//         }

//         drawCanvas(thectx)
//     }
//     //if ((evt.key == "n") || (evt.key == "N")){
//     //    downloadSegmentation()
//     //}
//     if ((evt.key == thectx.keyCodes.hideShowMask) || (evt.key == thectx.keyCodes.hideShowMask.toUpperCase())){
//        hideShowMask()
//     }
//     if (evt.key == thectx.keyCodes.increaseMaskOpacity){
//         var x = parseFloat(document.querySelector("#pr_canvas").style.opacity);
//         x += 0.1;
//         if (x > 1) { x = 1; }
//         document.querySelector("#pr_canvas").style.opacity = x;
//         document.getElementById("maskOpacityText").value = x.toFixed(1);
//         //sync to toolbar
//         maskOpacitySlider.slider('setValue',$("#maskOpacityText").val(), true);
        
//     }
//     if (evt.key == thectx.keyCodes.increasePointerOpacity){

//         if (DGInitialized){
//             var x = parseFloat(thectx.labels.dgPos.opacity/255)
//             x += 0.1;
//             if (x > 1) { x = 1; }
//             thectx.labels.dgPos.opacity = parseInt(x*255);
//             thectx.labels.dgNeg.opacity = parseInt(x*255);
//         }
//         else{
//             var x = parseFloat(thectx.labels.vis.opacity/255)
//             x += 0.1;
//             if (x > 1) { x = 1; }
//             thectx.labels.vis.opacity = parseInt(x*255);
//         }
//         draw(vis_canvas, posx, posy)
//     }
//     if (evt.key == thectx.keyCodes.decreaseMaskOpacity){
//         var x = document.querySelector("#pr_canvas").style.opacity
//         x -= 0.1;
//         if (x < 0.11) { x = 0.1; }
//         document.querySelector("#pr_canvas").style.opacity = x;
//         document.getElementById("maskOpacityText").value = x.toFixed(1);
//         //sync to toolbar
//         maskOpacitySlider.slider('setValue',$("#maskOpacityText").val(), true);
//     }
//     if (evt.key == thectx.keyCodes.decreasePointerOpacity){
//         if (DGInitialized){
//             var x = parseFloat(thectx.labels.dgPos.opacity/255)
//             x -= 0.1;
//             if (x < 0.11) { x = 0.1; }
//             thectx.labels.dgPos.opacity = parseInt(x*255);
//             thectx.labels.dgNeg.opacity = parseInt(x*255);
//         }
//         else{
//             var x = parseFloat(thectx.labels.vis.opacity/255)
//             x -= 0.1;
//             if (x < 0.11) { x = 0.1; }
//             thectx.labels.vis.opacity = parseInt(x*255);
//         }
//         draw(vis_canvas, posx, posy)
//     }
//     if (evt.key == thectx.keyCodes.resetTransform){
//         if (!evt.ctrlKey){

//             var slice = thectx.slider.value;
//             var sliceSize = thectx.sliceSize;
//             var sliceOffset = sliceSize * slice;
//             var thisslice = thectx.typedData.slice(sliceOffset,sliceOffset+sliceSize)

//             initIntensityOnFirstLoad(thisslice);

//             mirrorActivated = false
//             rotationCSS = 0
//             changeCSSTransform()
//         }

        
//         translationX = 0
//         translationY = 0
//         scaleValue = 1
//         drawCanvas(thectx); 
//     }
//     if (evt.key == "v"){

//         var sumpixels = 0
//         var volumeOneVoxel=thectx.niftiHeader["pixDims"][1]*thectx.niftiHeader["pixDims"][2]*thectx.niftiHeader["pixDims"][3]
//         var sumpixels = 0
//         var total = thectx.segData.length
//         var segData = thectx.segData
//         for (var counter=0; counter < total; counter++){
//             if (segData[counter]>0){
//                 sumpixels+=1
//             }
//         }

//         console.log("segmented voxels = " + String(sumpixels))
//         console.log("volume = " + String(Math.round(sumpixels*volumeOneVoxel)/1000)+ " ml")
//     }
//     if (evt.key == "t"){
//         thresholdActivated = !thresholdActivated
//         document.getElementById("threshChBox").checked = thresholdActivated;
//         //toggle the threshold; this works because this events makes the same thing and they start with the same state
//         $('.toolbar-toggle-btn[data-toggle-targetid="threshChBox"]').not('.inactive').trigger('click')

//         requestAnimationFrame(simpleDraw)
//     }

//     if (evt.key == "T"){
//         let unseenRoi =  uns_ctx_vis.getImageData(0,0,thectx.cols,thectx.rows);
//         let slice = thectx.slider.value;
//         let sliceSize = thectx.sliceSize;
//         let sliceOffset = sliceSize * slice;
    
//         //var x = Math.floor(posx/scaleValue - translationX);
//         //var y = Math.floor(posy/scaleValue - translationY);
//         //var centerValue = thectx.typedData[sliceOffset + y*thectx.cols + x]
    
//         let array = []
    
//         for (let p=0; p<unseenRoi.data.length; p+=4){
//             if (unseenRoi.data[p+3]>0){
//                 array.push(thectx.typedData[sliceOffset+p/4])
//             }
//         }    

//         let minAndMax = minMaxArray(array)
//         let min = minAndMax[0]
//         let max = minAndMax[1]

//         lowerThreshold = min
//         upperThreshold = max
//         thrSlider.slider('setValue',[lowerThreshold,upperThreshold], true, true);
//         //current toggle threshold button
//         let currentThrButton = $('.toolbar-toggle-btn[data-toggle-targetid="threshChBox"]').not('.inactive');
//         //only turn on if it's off (which means the toggle-value must be = "true")
//         if( currentThrButton.data('toggle-value') ){
//             $('.toolbar-toggle-btn[data-toggle-targetid="threshChBox"]').not('.inactive').trigger('click')
//         }
        
        
//         thresholdActivated = true

//         minThrText.value = lowerThreshold
//         maxThrText.value = upperThreshold

//         document.getElementById("threshChBox").checked = true;

//         requestAnimationFrame(simpleDrawCanvas)
//     }


//     if (evt.key == "i"){
        
//         roiAreaAnalysis()
//     }
//     if (mouse_over_canvas && evt.key == "-"){
//         var unseenRoi =  uns_ctx_vis.getImageData(0,0,thectx.cols,thectx.rows);
//         var slice = thectx.slider.value;
//         var sliceSize = thectx.sliceSize;
//         var sliceOffset = sliceSize * slice;

//         var array = []
//         for (var p=0; p<unseenRoi.data.length; p+=4){
//             if (unseenRoi.data[p+3]>0){
//                 array.push(thectx.typedData[sliceOffset+p/4])
//             }
//         }
//         var avergageValue = meanOfArray(array)


//         lowerThreshold = avergageValue
//         thresholdActivated = true
//         document.getElementById("threshChBox").checked = true;
//         console.log("Lower threshold set to " + lowerThreshold)
//         minThrText.value = lowerThreshold

//         thrSlider.slider('setValue',[parseInt(lowerThreshold),parseInt(upperThreshold)], true, true);
//         $('#threshChBox').prop('checked', true);

//         requestAnimationFrame(simpleDraw)
//     }
//     if (mouse_over_canvas && evt.key == "+"){
//         var unseenRoi =  uns_ctx_vis.getImageData(0,0,thectx.cols,thectx.rows);
//         var slice = thectx.slider.value;
//         var sliceSize = thectx.sliceSize;
//         var sliceOffset = sliceSize * slice;

//         var array = []
//         for (var p=0; p<unseenRoi.data.length; p+=4){
//             if (unseenRoi.data[p+3]>0){
//                 array.push(thectx.typedData[sliceOffset+p/4])
//             }
//         }
//         var avergageValue = meanOfArray(array)

//         upperThreshold = avergageValue
//         thresholdActivated = true
//         document.getElementById("threshChBox").checked = true;
//         console.log("Upper threshold set to " + upperThreshold)
//         maxThrText.value = upperThreshold

//         thrSlider.slider('setValue',[lowerThreshold,upperThreshold], true, true);
//         $('#threshChBox').prop('checked', true);
//         requestAnimationFrame(simpleDraw)

//     }
//     if (evt.key == "p" || evt.key ==" "){
//         console.log('replaced by startAIpredictOnCurrentSlice function in nifti-viewer.js');
//         // if (selectedModel.name!="none"){
//         //     if (thectx.memorySeg){
//         //         memorizeSlice()
//         //     }
//         //     selectedModel.neighborSlice=0
//         //     tf.tidy(() => {predictCurrentSlice(selectedModel, windowedImageDataPredicting)});
//         //     drawCanvas(thectx);
//         // }
//     }
//     if (evt.key == "P"){

//         //predict all slices
//         if (selectedModel.name!="none"){
//             for (var i = 0, p = Promise.resolve(); i<=parseInt(thectx.slider.max);i+=1){
//                 var a=parseInt(thectx.slider.max)
//                 p = p.then(_ => new Promise(resolve =>
//                     setTimeout(function () {
//                         thectx.slider.value = a
//                         upperLeftInfoBar.innerHTML="Segmenting. "+String(a)+ " slices left"
//                         tf.tidy(() => {predictCurrentSlice(selectedModel, windowedImageDataPredicting, sync=true)});
//                         drawCanvas(thectx);
//                         a--
//                         if (a<0){
//                             upperLeftInfoBar.innerHTML=" "
//                         }
//                         resolve();
//                     }, 0)
//                 ));
//                 upperLeftInfoBar.innerHTML=" "
//                 //drawCanvas(thectx);
//                 //tf.tidy(() => {predictCurrentSlice(selectedModel, windowedImageDataPredicting, sync=true)});
//             }
//         }
//     }
//     if (evt.key == "c"){
//         if (selectedModel.name!="none"){
//             //predict slice below
//             if (thectx.slider.value>0){
//                 thectx.slider.value=parseInt(thectx.slider.value)-1
//                 drawCanvas(thectx);
//                 selectedModel.neighborSlice=1
//                 tf.tidy(() => {predictCurrentSlice(selectedModel, windowedImageDataPredicting)});
//             }
//         }
//     }
//     if (evt.key == "x"){
//         if (selectedModel.name!="none"){
//         //predict slice above
//             if (thectx.slider.value<parseInt(thectx.slider.max)){
//                 thectx.slider.value=parseInt(thectx.slider.value)+1
//                 drawCanvas(thectx);
//                 selectedModel.neighborSlice=-1
//                 tf.tidy(() => {predictCurrentSlice(selectedModel, windowedImageDataPredicting)});
//             }
//         }
//     }
//     if (evt.key == "g"){
//         //replaced by corresponding function toggleDeepgrow
//         toggleDeepgrow();
//         // if (deepGrowModel.name!="none"){
//         //     DGInitialized = !DGInitialized
//         //     if (!DGInitialized){
//         //         sizeOfCircle = parseFloat(histryPointerSize);
//         //         document.getElementById("pointerSizeText").value = sizeOfCircle.toFixed(2)
                
//         //         setTimeout(function(){
//         //             DGActivated = false;
//         //             DGInitialized = false;
//         //             draw(vis_canvas, posx, posy)},0)
//         //     }
//         //     else{
//         //         histryPointerSize = sizeOfCircle
//         //         sizeOfCircle = 5*(thectx.cols/512);
//         //         document.getElementById("pointerSizeText").value = sizeOfCircle.toFixed(2)    
//         //         draw(vis_canvas, posx, posy)
//         //     }
//         // }

//     }
//     if (mouse_over_canvas && evt.key == "1"){
//         //mediastinum
//         var windowWidth = 350;
//         var windowLevel = 60;

//         intensDiv = windowWidth/255;
//         intensBaseline = windowLevel-(windowWidth/2);
//         drawCanvas(thectx);
//     }
//     if (mouse_over_canvas && evt.key == "2"){
//         //brain
//         var windowWidth = 80;
//         var windowLevel = 40;

//         intensDiv = windowWidth/255;
//         intensBaseline = windowLevel-(windowWidth/2);
//         drawCanvas(thectx);
//     }
//     if (mouse_over_canvas && evt.key == "3"){
//         //lungs
//         var windowWidth = 1500;
//         var windowLevel = -450;

//         intensDiv = windowWidth/255;
//         intensBaseline = windowLevel-(windowWidth/2);
//         drawCanvas(thectx);
//     }
//     if (mouse_over_canvas && evt.key == "4"){
//         //soft tissue
//         var windowWidth = 450;
//         var windowLevel = 50;

//         intensDiv = windowWidth/255;
//         intensBaseline = windowLevel-(windowWidth/2);
//         drawCanvas(thectx);
//     }
//     if (mouse_over_canvas && evt.key == "5"){
//         //bones
//         var windowWidth = 2000;
//         var windowLevel = 350;

//         intensDiv = windowWidth/255
//         intensBaseline = windowLevel-(windowWidth/2)
//         drawCanvas(thectx);
//     }
//     if (mouse_over_canvas && evt.key == "6"){
//         //normalize
//         var slice = thectx.slider.value;
//         var sliceSize = thectx.sliceSize;
//         var sliceOffset = sliceSize * slice;
    
//         var thisslice = thectx.typedData.slice(sliceOffset,sliceOffset+sliceSize)
    
//         initIntensityOnFirstLoad(thisslice)
//         drawCanvas(thectx);
//     }
//     if (mouse_over_canvas && evt.key == "7"){
//         let unseenRoi =  uns_ctx_vis.getImageData(0,0,thectx.cols,thectx.rows);
//         let slice = thectx.slider.value;
//         let sliceSize = thectx.cols * thectx.rows;
//         let sliceOffset = sliceSize * slice;
    
//         let x = Math.floor(posx/scaleValue - translationX);
//         let y = Math.floor(posy/scaleValue - translationY);
//         //var centerValue = thectx.typedData[sliceOffset + y*thectx.cols + x]
    
//         let array = []
    
//         for (let p=0; p<unseenRoi.data.length; p+=4){
//             if (unseenRoi.data[p+3]>0){
//                 array.push(thectx.typedData[sliceOffset+p/4])
//             }
//         }

//         let min = minMaxArray(array)[0];
//         let max = minMaxArray(array)[1];
//         intensBaseline = min;
//         intensDiv = (max-min)/255;
//         requestAnimationFrame(simpleDrawCanvas)
        
//     }

//     if (evt.key == "ArrowUp" || evt.keyCode == 38){
//         var slice = parseInt(thectx.slider.value);
//         slice += 1;
//         if ((slice >= 0) && (slice <= thectx.slider.max)) {
//             thectx.slider.value = parseInt(slice);
//             drawCanvas(thectx);
//         }
//     }
//     if (evt.key == "ArrowDown" || evt.keyCode == 40){
//         var slice = parseInt(thectx.slider.value);
//         slice -= 1;
//         if ((slice >= 0) && (slice <= thectx.slider.max)) {
//             thectx.slider.value = parseInt(slice);
//             drawCanvas(thectx);
//         }
//     }
//     if (evt.key == "F1" || evt.keyCode == 112){
        
//         //if starts with #, then make zero
//         //else display rows, cols, max slices, distance in x, y, z, 
//         //volume per voxel. Total voxels. Max val, min val.
//         var pixDim1 = thectx.niftiHeader["pixDims"][1].toFixed(3)
//         var pixDim2 = thectx.niftiHeader["pixDims"][2].toFixed(3)
//         var pixDim3 = thectx.niftiHeader["pixDims"][3].toFixed(3)

//         if (upperLeftInfoBar.innerHTML[0]!="#"){
//             upperLeftInfoBar.innerHTML=("########Volume info####### <br>");
//             upperLeftInfoBar.innerHTML+=("Filename: "+String(thectx.fileName)+"<br>");
//             upperLeftInfoBar.innerHTML+=("Slices: "+String(parseInt(thectx.slider.max)+1)+"<br>");
//             upperLeftInfoBar.innerHTML+=("Rows: "+String(thectx.rows)+"<br>");
//             upperLeftInfoBar.innerHTML+=("Cols: "+String(thectx.cols)+"<br>");
//             upperLeftInfoBar.innerHTML+=("pixDim 1: "+String(pixDim1)+" mm <br>");
//             upperLeftInfoBar.innerHTML+=("pixDim 2: "+String(pixDim2)+" mm <br>");
//             upperLeftInfoBar.innerHTML+=("pixDim 3 (sl. thickness): "+String(pixDim3)+" mm <br>");
//         }
//         else{
//             upperLeftInfoBar.innerHTML=" "
//         }
//     }
//     if (!evt.shiftKey && (evt.key == "*" || evt.keyCode == 106)){

//         memorizeSlice()
        
//         var slice = parseInt(thectx.slider.value);
//         var sliceSize = thectx.sliceSize;
//         var sliceOffset = sliceSize * slice;
//         var sliceMask = thectx.segData.slice(sliceOffset,sliceOffset+sliceSize)

//         var posX = mousePos["x"]
//         var posY = mousePos["y"] 

//         var posX = posX/scaleValue - translationX;
//         var posY = posY/scaleValue - translationY;

//         var island = island2DFunction(sliceMask, posX, posY, thectx.rows, thectx.cols)

//         segmValue=thectx.labels.currentLabel

//         //makes sure to not delete locked
//         for (var p=0; p<island.length; p+=1){
//             if (island[p]>0){
//                 var segValueOfVoxel = thectx.segData[sliceOffset+p]
//                 if (segValueOfVoxel>0){
//                     var lockedStatus = thectx.labels[segValueOfVoxel].locked
//                     if (!lockedStatus){
//                         thectx.segData[sliceOffset+p] = segmValue
//                     }
//                 }
//                 else{
//                     thectx.segData[sliceOffset+p] = segmValue
//                 }
//             }

//             //here deletion occurs
//             else if (sliceMask[p]>0){
//                 var segValueOfVoxel = thectx.segData[sliceOffset+p]
//                 var lockedStatus = thectx.labels[segValueOfVoxel].locked

//                 //if same value as current label and unlocked, then delete
//                 if (!lockedStatus && segmValue == segValueOfVoxel){
//                     thectx.segData[sliceOffset+p] = 0
//                 }
//             }
//             //this seems to never be relevant
//             //else{
//             //    thectx.segData[sliceOffset+p] = 0
//             //}
//         }
//         drawCanvas(thectx)
//     }

//     if (evt.key == "l"){
//         var posX = mousePos["x"]
//         var posY = mousePos["y"] 

//         var posX = posX/scaleValue - translationX;
//         var posY = posY/scaleValue - translationY;


//         if (subSegmentation.mode==1){
//             if (!subSegmentation.activated){
//                 subSegmentation.activated = true
//                 subSegmentation.pos["1"]=[posX,posY]
//             }
//             else{
//                 subSegmentation.activated = false
//                 subSegmentation.pos["2"]=[posX,posY]
//                 subSegmentation.mode=2
//                 subsegment(1,2)
//             }
//         }
//         else if (subSegmentation.mode==2){
//             if (!subSegmentation.activated){
//                 subSegmentation.activated = true
//                 subSegmentation.pos["1"]=[posX,posY]
//             }
//             else{
//                 subSegmentation.activated = false
//                 subSegmentation.pos["2"]=[posX,posY]
//                 subSegmentation.mode=1
//                 subsegment(2,3)
//             }
//         }


//     }

//     if (evt.shiftKey && (evt.key == "*" || evt.keyCode == 106)){

//         //removes the island pointed on
        
//         var slice = parseInt(thectx.slider.value);

//         var posX = mousePos["x"]
//         var posY = mousePos["y"] 

//         var posX = posX/scaleValue - translationX;
//         var posY = posY/scaleValue - translationY;

//         var island = island3DFunction(thectx.segData, posX, posY, slice, thectx.rows, thectx.cols)

//         segmValue=thectx.labels.currentLabel

//         //makes sure to not delete locked
//         for (var p=0; p<island.length; p+=1){
//             if (island[p]>0){
//                 var segValueOfVoxel = thectx.segData[p]
//                 if (segValueOfVoxel>0){
//                     var lockedStatus = thectx.labels[segValueOfVoxel].locked
//                     if (!lockedStatus){
//                         thectx.segData[p] = segmValue
//                     }
//                 }
//                 else{
//                     thectx.segData[p] = segmValue
//                 }
//             }

//             //here deletion occurs
//             else if (thectx.segData[p]>0){
//                 var segValueOfVoxel = thectx.segData[p]
//                 var lockedStatus = thectx.labels[segValueOfVoxel].locked

//                 //if same value as current label and unlocked, then delete
//                 if (!lockedStatus && segmValue == segValueOfVoxel){
//                     thectx.segData[p] = 0
//                 }
//             }
//             //this seems to never be relevant
//             //else{
//             //    thectx.segData[sliceOffset+p] = 0
//             //}
//         }
//         drawCanvas(thectx)
//     }

//     if (evt.key == "<"){

//         memorizeSlice()

//         var slice = parseInt(thectx.slider.value);
//         var sliceSize = thectx.sliceSize;
//         var sliceOffset = sliceSize * slice;
//         var sliceMask = thectx.segData.slice(sliceOffset,sliceOffset+sliceSize)

//         var posX = mousePos["x"]
//         var posY = mousePos["y"] 

//         var posX = posX/scaleValue - translationX;
//         var posY = posY/scaleValue - translationY;

//         if (!thresholdActivated){
//             var island = island2DFunction(sliceMask, posX, posY, thectx.rows, thectx.cols,do0=true)
//         }
//         else {
//             let imageData = thectx.typedData.slice(sliceOffset,sliceOffset+sliceSize)
//             var island = island2DFunction(sliceMask, posX, posY, thectx.rows, thectx.cols,do0=true, threshold=true, imageData=imageData)
//         }

//         segmValue=thectx.labels.currentLabel

//         for (var p=0; p<island.length; p+=1){
//             if (island[p]>0){
//                 var segValueOfVoxel = thectx.segData[sliceOffset+p]
//                 if (segValueOfVoxel>0){
//                     var lockedStatus = thectx.labels[segValueOfVoxel].locked
//                     if (!lockedStatus){
//                         thectx.segData[sliceOffset+p] = segmValue
//                     }
//                 }
//                 else {
//                     thectx.segData[sliceOffset+p] = segmValue
//                 }
//             }
//         }

//         drawCanvas(thectx)
//     }

// })

// document.addEventListener('keyup', function(evt){

//     if (evt.key == "w" || evt.key == "W"){
       
//         clearInterval(refreshIntervalId)
//         resizingAct = false

//         if (!drawingNow && !MPRActivated){
//             draw(vis_canvas, posx, posy)
//         }
//         //sync new size to the slider in tools
//         pointerSizeSlider.slider('setValue',$('#pointerSizeText').val(), true);
//     }
//     if (evt.key == "s" || evt.key == "S"){
//         clearInterval(refreshIntervalId)
//         resizingAct = false
//         if (!drawingNow && !MPRActivated){
//             draw(vis_canvas, posx, posy)
//         }
//         //sync new size to the slider in tools
//         pointerSizeSlider.slider('setValue',$('#pointerSizeText').val(), true);
//     }
// })

// function mouseWheel(evt){
//     evt.preventDefault()
//     if (MPRActivated){
//         return
//     }
//     if (!evt.ctrlKey){
//         var x = parseInt(evt.deltaY);
//         var slice = parseInt(thectx.slider.value);
//         if (!DLRunning){
//             if (x<0){
//                 slice += 1;
//             }
//             else{
//                 slice -= 1;
//             }
//             if ((slice >= 0) && (slice <= thectx.slider.max)) {
//                 thectx.slider.value = parseInt(slice);
//                 drawCanvas(thectx);
//             }
//         }
//     }

//     if (evt.ctrlKey){
//         var x = parseInt(evt.deltaY);
//         var scaleValueOld = scaleValue;

//         if (x<0){
//             scaleValue*=1.2;
//             if (scaleValue>1000){scaleValue = 1000}
//         }
//         else{
//             scaleValue/=1.2;
//             if (scaleValue<0.1){scaleValue = 0.1}
//         }
        
//         var mousePos = getMousePos(vis_canvas, evt);
//         posx = mousePos.x;
//         posy = mousePos.y;
//         translationX -= posx * (1/scaleValueOld-1/scaleValue);
//         translationY -= posy * (1/scaleValueOld-1/scaleValue);
//         drawCanvas(thectx); 
//     }

// }

function exportMask(ctx){
    for (var p=0; p<thectx.segData.length; p++) {
        ctx.maskData[p] = ctx.segData[p];
    }
    ctx.maskImage = ctx.maskData.buffer;
}

function save_nifti(ctx){

    var saveData = (function () {
        var a = document.createElement("a");
        document.body.appendChild(a);
        a.style = "display: none";
        return function (data, fileName) {

            var blob = new Blob(data);
            var url = window.URL.createObjectURL(blob);

            a.href = url;
            a.download = fileName;
            a.click();
            window.URL.revokeObjectURL(url);
        };
    }());


    var data = [new Uint8Array(temp_nii_header,0,temp_nii_header.length),
                new Uint8Array(ctx.maskImage,0,ctx.maskImage.length)],
        fileName = "mask"+thectx.fileName+".nii";
    saveData(data, fileName);
}

// function mouseLeaves(){
//     if (MPRActivated){
//         return
//     }
//     mouse_over_canvas = false
//     drawActivated = false;
//     eraseActivated = false;
//     translateActivated = false;
//     zoomingAct = false;
//     windowingActivated = false;
// }



function getMousePos(vis_canvas, evt){

    var rect = vis_canvas.getBoundingClientRect();
    var heightDelta = vis_canvas.height/thectx.canvasHeight
    var widthDelta = vis_canvas.width/thectx.canvasWidth

    //normal situation, change this according to rotation, mirror vertical and horizontal
    const mousePos = {
        rX: evt.offsetX * widthDelta,
        rY: evt.offsetY * heightDelta,
        x: (evt.clientX - rect.left),
        y: (evt.clientY - rect.top)
    }

    if (thectx.canvasHeight){
        if (rotationCSS==0){
            if (!mirrorActivated){
                mousePos.x = evt.offsetX * widthDelta
                mousePos.y = evt.offsetY * heightDelta
                
            }else{
                if(!mirrorVerticalActivated){
                    mousePos.x = (rect.left + thectx.canvasWidth - evt.clientX) * widthDelta
                    mousePos.y = (evt.clientY - rect.top) * heightDelta
                   
                }else{
                   
                    mousePos.x = evt.offsetX * widthDelta
                    mousePos.y = evt.offsetY * heightDelta
                }
                
            }
        }
        if (rotationCSS==90){
            if (!mirrorActivated){
                if(!mirrorVerticalActivated){
                    mousePos.x = (evt.clientY - rect.top) * heightDelta
                    mousePos.y = (thectx.canvasHeight + rect.left - evt.clientX) * widthDelta
            
                }else{
                    
                    mousePos.x = (evt.clientY - rect.top) * heightDelta
                    mousePos.y = (evt.clientX - rect.left) * widthDelta
                }
                
            }
            else{
                if(!mirrorVerticalActivated){
                    mousePos.x = (rect.top + thectx.canvasWidth - evt.clientY) * heightDelta
                    mousePos.y = (thectx.canvasHeight + rect.left - evt.clientX) * widthDelta
                }else{
                    
                    mousePos.x = (rect.top + thectx.canvasWidth - evt.clientY) * heightDelta
                    mousePos.y = (evt.clientX - rect.left) * widthDelta
                }
                
            }
        }
        if (rotationCSS==180){
            if (!mirrorActivated){
                if(!mirrorVerticalActivated){
                    mousePos.x = (rect.left + thectx.canvasWidth - evt.clientX) * widthDelta
                    mousePos.y = (rect.top + thectx.canvasHeight - evt.clientY) * heightDelta
                }else{
                   
                    mousePos.x = (rect.left + thectx.canvasWidth - evt.clientX) * widthDelta
                    mousePos.y = (evt.clientY - rect.top) * heightDelta
                }
               
            }
            else{
                if(!mirrorVerticalActivated){
                    mousePos.x = (evt.clientX - rect.left ) * widthDelta
                    mousePos.y = (rect.top + thectx.canvasHeight - evt.clientY) * heightDelta
                }else{
                    
                    mousePos.x = (evt.clientX - rect.left) * widthDelta
                    mousePos.y = (evt.clientY - rect.top) * heightDelta
                }
                
            }
        }
        if (rotationCSS==270){
            if (!mirrorActivated){
                if(!mirrorVerticalActivated){
                    mousePos.x = (rect.top + thectx.canvasWidth - evt.clientY) * heightDelta
                    mousePos.y = (evt.clientX - rect.left) * widthDelta

                }else{
                 
                    mousePos.x = (rect.top + thectx.canvasWidth - evt.clientY) * heightDelta
                    mousePos.y = (thectx.canvasHeight + rect.left - evt.clientX) * widthDelta
                }
                
            }
            else{
                if(!mirrorVerticalActivated){
                    mousePos.x = (evt.clientY - rect.top) * heightDelta
                    mousePos.y = (evt.clientX - rect.left) * widthDelta
                }else{
                  
                    mousePos.x = (evt.clientY - rect.top) * heightDelta
                    mousePos.y = (thectx.canvasHeight + rect.left - evt.clientX) * widthDelta
                }
                
            }
        }
    }
    
    return mousePos
}

// var drawingNow = false

// drawingLine = {
//     fromX : 0,
//     fromY : 0,
//     active : false,
//     startX : 0,
//     startY : 0,
// }

function draw(vis_canvas, posx, posy){
   
    if (MPRActivated){
        MPRPointerShort()
        return
    }
  
    //returns if ongoing drawing...this saves unnecessary undisplayed drawing
    if(drawingNow){
        return
    }
    drawingNow = true

    let logFrameRate = false
    if (logFrameRate){
        //what is this for?
        window.frameRateTime = Date.now()
    }

    posx = posx/scaleValue - translationX;
    posy = posy/scaleValue - translationY;

    let canvasWidth = vis_canvas.width
    let canvasHeight = vis_canvas.height

    //0. clear uns_thr
    uns_ctx_thr.clearRect(0, 0, canvasWidth, canvasHeight);
   
    //1. do circle in uns_thr
    uns_ctx_thr.fillStyle = "rgba(255,0,0,255)";
    uns_ctx_thr.beginPath();
    if (!fluidPointActive){
        uns_ctx_thr.arc(Math.floor(posx)+0.5, Math.floor(posy)+0.5, sizeOfCircle, 0, 2 * Math.PI);
    }
    else{
        if (!DGInitialized){
            uns_ctx_thr.strokeStyle = "rgba(255,0,0,255)";
            uns_ctx_thr.lineWidth = sizeOfCircle*1.98;
            uns_ctx_thr.moveTo(drawingLine.fromX,drawingLine.fromY);
            uns_ctx_thr.lineTo(posx,posy);
            drawingLine.fromX = posx
            drawingLine.fromY = posy
            uns_ctx_thr.closePath()
            uns_ctx_thr.stroke()
        }

        //drawing with square
        //uns_ctx_thr.rect(posx-sizeOfCircle/2, posy-sizeOfCircle/2, sizeOfCircle, sizeOfCircle);
        //uns_ctx_thr.stroke();

        //line to for evt. implementation of boundry delineation
/*         uns_ctx_thr.lineWidth = sizeOfCircle;
        uns_ctx_thr.moveTo(historyPosx, historyPosy)
        uns_ctx_thr.lineTo(posx, posy)
        historyPosx = posx
        historyPosy = posy
        uns_ctx_thr.closePath()
        uns_ctx_thr.stroke() */

        uns_ctx_thr.arc(posx, posy, sizeOfCircle, 0, 2 * Math.PI);
        //uns_ctx_thr.stroke()
    }
    uns_ctx_thr.fill();

    //2. binarize vis circle and give it its color and opacity
    let visImData = uns_ctx_thr.getImageData(0,0,thectx.cols,thectx.rows)

    //"detaching from DOM", see http://www.onaluf.org/en/entry/13
    let visImData2 = visImData.data
    //let visImData2 = new Uint8ClampedArray(visImData.data.buffer)
    var total = visImData2.length


    if (!DGInitialized){
        let colormap = thectx.labels.vis.colormap
        let opacity = thectx.labels.vis.opacity

        //threshold preview
        if (thresholdPreview && thresholdActivated){
            var slice = thectx.slider.value
            var sliceSize = thectx.sliceSize;
            var sliceOffset = sliceSize * slice;
            var typedData = thectx.typedData;
        }

       
        for (let p=0; p<total; p+=4){
            if (visImData2[p]>0){
                visImData2[p] = colormap[0]
                visImData2[p+1] = colormap[1]
                visImData2[p+2] = colormap[2]
                visImData2[p+3] = opacity

                //show borders
                if (false){
                    if (visImData2[p-4]>0 && visImData2[p+4]>0 && visImData2[p+thectx.cols*4]>0 && visImData2[p-thectx.cols*4]>0){
                        visImData2[p+3] = 1
                    }
                }
                
                //threshold preview
                if (thresholdPreview && thresholdActivated){

                    let pos=sliceOffset+p/4

                    if (typedData[pos]<lowerThreshold || typedData[pos]>upperThreshold){
                        
                        //visImData2[p] = 0
                        //visImData2[p+1] = 0
                        //visImData2[p+2] = 0
                        visImData2[p+3] = opacity/2
                    }
                }
            }
        }
    }

    else{

        //if deepgrow
        
        let colormapPos = thectx.labels.dgPos.colormap
        let colormapNeg = thectx.labels.dgNeg.colormap
        let opacity = thectx.labels.dgPos.opacity

        let slice = thectx.slider.value;
        let sliceSize = thectx.sliceSize;
        let sliceOffset = sliceSize * slice;

        //1. make temp from full and vis data
        thectx.DG.temp = new Int8Array(sliceSize)

        for (let p=0; p<total; p+=1){
            let p4 = p*4
            //geting temp DG guides from DG volume
            thectx.DG.temp[p]=thectx.DG.full[sliceOffset+p]

            //if point is positive then draw it into temp
            if (visImData2[p4]>0){
                if (thectx.DG.positive){
                    thectx.DG.temp[p] += 1
                }
                else{
                    thectx.DG.temp[p] -= 1
                }
                //the following is for overlapping negative and positive points
                //seems to be enough to remove opacity
                //visImData2[p] = 0
                //visImData2[p+1] = 0
                //visImData2[p+2] = 0
                visImData2[p4+3] = 0
            }

            //if temp not zero, then draw it into vis
            if (thectx.DG.temp[p]!=0){
                if (thectx.DG.temp[p]>0){
                    visImData2[p4] = colormapPos[0]
                    visImData2[p4+1] = colormapPos[1]
                    visImData2[p4+2] = colormapPos[2]
                    visImData2[p4+3] = opacity
                }
                else{
                    visImData2[p4] = colormapNeg[0]
                    visImData2[p4+1] = colormapNeg[1]
                    visImData2[p4+2] = colormapNeg[2]
                    visImData2[p4+3] = opacity
                }
            }
        }
    }

    //"attaching back" see http://www.onaluf.org/en/entry/13
    //visImData.data = visImData2

    uns_ctx_vis.putImageData(visImData, 0, 0);

    if ((drawActivated && !thresholdActivated) && !DGActivated){

        //following adds to global mask
        if (eraseActivated){
            segmToMaskData(visImData, 0)
        }
        else{
            segmToMaskData(visImData, thectx.labels.currentLabel)
        }
        //displays it...the slowest of all in normal draw
        visualizeMaskData()
    }

    if ((thresholdActivated && drawActivated) && !DGActivated){
        try{
            if (eraseActivated){
                segmToMaskData(visImData, 0)
            }
            else{
                thrsToMaskData(visImData, thectx.labels.currentLabel)
            }
            visualizeMaskData()
        }catch{}
    }

    if (DGActivated && !DLRunning){
        DLRunning = true;

        if (deepGrowModel.status == "first"){
            deepGrowModel.status = "second"
            tf.tidy(() => {predictCurrentSlice(deepGrowPreModel, windowedImageDataPredicting, sync=true, DGActivated=true)});
        }
        else{
            tf.tidy(() => {predictCurrentSlice(deepGrowModel, windowedImageDataPredicting, sync=true, DGActivated=true)});
        }
    }

    //Below is only change of the canvases used for visualizing

    //this part visualizes pointer
    
    vis_ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    vis_ctx.scale(scaleValue, scaleValue);
    vis_ctx.drawImage(uns_canvas_vis, translationX, translationY);
    vis_ctx.setTransform(1, 0, 0, 1, 0, 0);
    //vis_ctx.scale(1/scaleValue, 1/scaleValue);
    
    //following visualizes segmentation
    pr_ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    pr_ctx.scale(scaleValue, scaleValue);
    pr_ctx.drawImage(uns_canvas_mask, translationX, translationY);
    pr_ctx.setTransform(1, 0, 0, 1, 0, 0)
    //pr_ctx.scale(1/scaleValue, 1/scaleValue);

    if (pixelValShowAct){
        try{
            var upperLeftInfoBar = document.getElementById("upperLeftInfoBar");
            var x = Math.floor(posx);
            var y = Math.floor(posy);

            var slice = thectx.slider.value;
            var typedData = thectx.typedData;
            var cols = thectx.niftiHeader.dims[1];
            var rows = thectx.niftiHeader.dims[2];
            var sliceSize = cols * rows;
            var sliceOffset = sliceSize * slice;

            var voxelvalue = typedData[sliceOffset + y*cols + x]
            var maskValue = thectx.segData[sliceOffset + y*cols + x]

            upperLeftInfoBar.innerHTML = "Voxel value: "+String(voxelvalue);
            upperLeftInfoBar.innerHTML+= "<br> Mask value: "+String(maskValue) + "<br>";
        }
        catch{}
    }
    
    if (segVolumeShowAct && (drawActivated || DGActivated)){
        try{
            let upperLeftInfoBar = document.getElementById("upperLeftInfoBar");
            let volumeOneVoxel = thectx.niftiHeader["pixDims"][1]*thectx.niftiHeader["pixDims"][2]*thectx.niftiHeader["pixDims"][3]
            let sumpixels = 0
            let total = thectx.segData.length
            for (let counter=0; counter < total; counter++){
                if (thectx.segData[counter]>0){
                    sumpixels+=1
                }
            }
            if (pixelValShowAct){
                upperLeftInfoBar.innerHTML+= "Segmented voxels = " + String(sumpixels) + " <br> Volume = " + String(Math.round(sumpixels*volumeOneVoxel)/1000)+ " ml"
            }
            else{
                upperLeftInfoBar.innerHTML= "Segmented voxels = " + String(sumpixels) + " <br> Volume = " + String(Math.round(sumpixels*volumeOneVoxel)/1000)+ " ml"
            }
        }
        catch{console.log("error volume measure")}
    }

    if (logFrameRate){console.log(Date.now()-frameRateTime)}
    


    drawingNow = false

    if (globalCaliperVals.activated){
        globalCaliperVals.toRow = posy
        globalCaliperVals.toCol = posx
        drawLineFuncLilSofieElisabeth()
    }
    
    //areaAnalysisExecute(thectx.labels.currentLabel)
}

///////////////////////////////////////////////////


function adjustWindowning(value) {
    //if (x > 255) { x = 255 }
    //if (x < 0) { x = 0 }
    return (value-intensBaseline)/intensDiv
}

function drawCanvas(myctx) {
    if (MPRActivated){
        showMatrixSimple(matrixGlobal)
        return
    }
    
    //var a = Date.now()

    let slice = myctx.slider.value;
    let typedData = myctx.typedData;
    // get nifti dimensions
    let cols = thectx.cols;
    let rows = thectx.rows;

    let canvasWidth = bg_canvas.width
    let canvasHeight = bg_canvas.height

    // set canvas dimensions to nifti slice dimensions
    // canvas.width = cols;
    // canvas.height = rows;

    // make canvas image data
    let canvasImageData = new ImageData(cols, rows)
    //ctx.createImageData(cols, rows);

    // offset to specified slice
    let sliceSize = cols * rows;
    let sliceOffset = sliceSize * slice;
    // draw pixels

    let canvasImageData2 = canvasImageData.data

    let rowOffset, offset, value, intensityValue, offsetMult4

    if (softSlice.draw){
        typedData = softSlice.createOneSlice()
        sliceOffset = 0
    }

    for (let row = 0; row < rows; row++) {
        rowOffset = row * cols;
        for (let col = 0; col < cols; col++) {
            offset = sliceOffset + rowOffset + col;
            value = typedData[offset];

            intensityValue = adjustWindowning(value);
            offsetMult4 = (rowOffset + col) * 4
            canvasImageData2[offsetMult4] = intensityValue;
            canvasImageData2[offsetMult4 + 1] = intensityValue;
            canvasImageData2[offsetMult4 + 2] = intensityValue;
            canvasImageData2[offsetMult4 + 3] = 255;
        }
    }
    canvasImageData.data = canvasImageData2


    uns_ctx.putImageData(canvasImageData, 0, 0);
    

    if (interpolActive){
        bg_ctx.imageSmoothingEnabled       = true;
        bg_ctx.imageSmoothingQuality = 'low' //baseline is "low". High looks better
    }
    else{
        bg_ctx.imageSmoothingEnabled       = false;
    }
    bg_ctx.webkitImageSmoothingEnabled =  bg_ctx.imageSmoothingEnabled;
    bg_ctx.mozImageSmoothingEnabled    =  bg_ctx.imageSmoothingEnabled;
    bg_ctx.msImageSmoothingEnabled     =  bg_ctx.imageSmoothingEnabled;
    bg_ctx.oImageSmoothingEnabled      =  bg_ctx.imageSmoothingEnabled;

    bg_ctx.clearRect(0, 0, canvasWidth, canvasHeight)
    bg_ctx.scale(scaleValue, scaleValue);
    bg_ctx.drawImage(uns_canvas, translationX, translationY);

    bg_ctx.setTransform(1, 0, 0, 1, 0, 0)
    

    //shortShowMPR()

    visualizeMaskData();
    draw(vis_canvas, posx, posy);

    //console.log(Date.now()-a)

}

function initIntensityOnFirstLoad(imageData){
    var max = 0;
    var min = 0;
    for (var i = 0; i<imageData.length;i++){ 
        if (imageData[i]>max){ 
            max = imageData[i];
        }
        if (imageData[i]<min){ 
            min = imageData[i];
        }
    }
    if (min<-1024){
        min = -1024
    }

    changeWindowing(min, max)
    //intensBaseline = min;
    //intensDiv = (max-min)/255;

    if (startUpConditions.intensBaseline){
        intensBaseline = startUpConditions.intensBaseline
        startUpConditions.intensBaseline = false

        if (startUpConditions.intensDiv){
            intensDiv = startUpConditions.intensDiv
            startUpConditions.intensDiv = false
        }
    }

    if (startUpConditions.rot180){
        rot90CSS()
        rot90CSS()
    }
    if (startUpConditions.mirror){
        mirrorCSS()
    }
    
    // var max = 0;
    // var min = 0;
    // for (var i = 0; i<imageData.length;i++){ 
    //     if (imageData[i]>max){ 
    //         max = imageData[i];
    //     }
    //     if (imageData[i]<min){ 
    //         min = imageData[i];
    //     }
    // }
    // if (min<-1024){
    //     min = -1024
    // }
    // intensBaseline = min;
    // intensDiv = (max-min)/255;

    // if (startUpConditions.intensBaseline){
    //     intensBaseline = startUpConditions.intensBaseline
    //     startUpConditions.intensBaseline = false

    //     if (startUpConditions.intensDiv){
    //         intensDiv = startUpConditions.intensDiv
    //         startUpConditions.intensDiv = false
    //     }
    // }
}






// const wrapperTopPosition = 50;
// const toolbarWidth = 250;
// const gapSize = 3;
// const sliderWidth = 13;

function resizeCanvas(heightInPixels, widthInPixels){


    // //change when shape x and y not even
    let ratioColsRows = (thectx.rows/thectx.cols)
    if (thectx.niftiHeader){
        let pixDim1 = thectx.niftiHeader.pixDims[1]
        let pixDim2 = thectx.niftiHeader.pixDims[2]
        if (pixDim1!=pixDim2){
            //console.log("uneven pixdims")
            let ratioPixDims = pixDim1/pixDim2
            //console.log(ratioPixDims)
            ratioColsRows/=ratioPixDims
        }
    }


    //find the viewportCol size
    const viewportCol = document.getElementById("viewport");
    let maxWidth, maxHeight, H, W
 

    if( thectx.rows != thectx.cols && (rotationCSS==90 || rotationCSS==270) ){
        maxWidth = viewportCol.clientHeight 
        maxHeight = viewportCol.clientWidth - 30

        H = maxHeight; //window.innerHeight-wrapperTopPosition-5
        W = Math.floor(H / ratioColsRows); //min 

        if(W > maxWidth){
            W = maxWidth;
            H = Math.floor(W * ratioColsRows);
        }

    }else{
        maxWidth = viewportCol.clientWidth - 30 
        maxHeight = viewportCol.clientHeight 
        
        H = maxHeight; //window.innerHeight-wrapperTopPosition-5
        W = Math.floor(H / ratioColsRows); //min 

        if(W > maxWidth){
            W = maxWidth;
            H = Math.floor(W * ratioColsRows);
        }
    }

    thectx.canvasHeight = H*zoom;
    thectx.canvasWidth = W*zoom;
    
    let draggableCanvas = document.getElementById('draggableCanvas')
         

    // if (rotationCSS==90 || rotationCSS==270){
    //     H = maxWidth; //window.innerHeight-wrapperTopPosition-5
    //     W = Math.floor(H / ratioColsRows); //min 

    //     if(W < maxWidth){
    //         W = maxWidth;
    //         H = Math.floor(W * ratioColsRows);
    //     }

    // }else{
    //     H = maxHeight; //window.innerHeight-wrapperTopPosition-5
    //     W = Math.floor(H / ratioColsRows); //min 

    //     if(W < maxWidth){
    //         W = maxWidth;
    //         H = Math.floor(W * ratioColsRows);
    //     }
    // }

       
    

    // const wrapperWidth = widthInPixels;// - (2*gapSize) - (2*toolbarWidth) - sliderWidth;
    //console.log(thectx.canvasHeight, thectx.canvasWidth)

    let xAdjust = 0
    let yAdjust = 0
    if( thectx.rows != thectx.cols){
        xAdjust = 55
    }

    let wrapperLeft = 0;//parseInt( (widthInPixels/2) - (W/2) );
    let wrapperTop = 0;
    if (rotationCSS==90 ){
        wrapperLeft = viewportCol.clientWidth - thectx.canvasWidth - xAdjust
        wrapperTop = -xAdjust

    }else if(rotationCSS==180){
        wrapperLeft = viewportCol.clientWidth - thectx.canvasWidth + 5
        wrapperTop = viewportCol.clientWidth - thectx.canvasWidth + 5

    }else if(rotationCSS==270){
        wrapperLeft = xAdjust
        wrapperTop = viewportCol.clientWidth - thectx.canvasWidth + 5
    }

    //grab elements needed to change
    var wrapper = document.getElementById("wrapper");
    var slider = document.getElementById("myRange")
    var rightToolbar = document.getElementById("toolbar-right");
    let leftToolbar = document.getElementById('toolbar-left');

    //left toolbar
    //leftToolbar.style.height = String(heightInPixels)+"px";
    //leftToolbar.style.width = String(toolbarWidth)+"px";
    //leftToolbar.style.top = String(wrapperTopPosition) + "px";
    //leftToolbar.style.left = String(gapSize) + "px";

    //right toolbar
    //rightToolbar.style.height = String(heightInPixels)+"px";
    //rightToolbar.style.width = String(toolbarWidth)+"px";
    //rightToolbar.style.top = String(wrapperTopPosition) + "px";
    //rightToolbar.style.right = String(gapSize) + "px";

    //wrapper div
    //wrapper.style.height = String(heightInPixels)+"px";
    //wrapper.style.width = String(widthInPixels-(2*gapSize))+"px";
    //wrapper.style.top = String(wrapperTopPosition) + "px";
    //wrapper.style.left = String(gapSize) + "px";//String(3 + toolbarWidth + gapSize) + "px";
    
    //is the right toolbar minimized?
    const rightToolbarIsMinimized = $('#toolbar-right').hasClass('minimize')
    const rightToolbarMargin = rightToolbarIsMinimized ? 0 : toolbarWidth
    //slider
    slider.style.width = String(heightInPixels)+"px";
    slider.style.right = String(-parseInt(heightInPixels/2) + sliderWidth - (2*gapSize) -(0*15))+"px"; //String(-parseInt(heightInPixels/2) + rightToolbarMargin + sliderWidth - (2*gapSize))+"px";
    slider.style.top = String(parseInt(heightInPixels/2)-7)+"px";

   
    bg_canvas.style.height = String(thectx.canvasHeight)+"px";
    bg_canvas.style.width = String(thectx.canvasWidth)+"px";
    //bg_canvas.style.left = String(wrapperLeft)+"px";
    //bg_canvas.style.top = String(wrapperTop)+"px";
    
    pr_canvas.style.height = String(thectx.canvasHeight)+"px";
    pr_canvas.style.width = String(thectx.canvasWidth)+"px";
    //pr_canvas.style.left = String(wrapperLeft)+"px";
    //pr_canvas.style.top = String(wrapperTop)+"px";
        
    vis_canvas.style.height = String(thectx.canvasHeight)+"px";
    vis_canvas.style.width = String(thectx.canvasWidth)+"px";
    //vis_canvas.style.left = String(wrapperLeft)+"px";
    //vis_canvas.style.top = String(wrapperTop)+"px";

    
    

    //if (thectx.canvasHeight !==thectx.canvasWidth){
       
        // if (rotationCSS==90 || rotationCSS==270){
        //     wrapper.style.top = String(Math.round((thectx.canvasWidth-thectx.canvasHeight)/2)+wrapperTopPosition)+"px"
        //     wrapper.style.left = String(Math.round((thectx.canvasHeight-thectx.canvasWidth)/2)+gapSize)+"px"

        // }else{
        //     wrapper.style.top = wrapperTopPosition + "px"
        //     wrapper.style.left = gapSize + "px"

        // }
    //}

}

// fitToScreen()
// document.body.onresize = fitToScreen
function fitToScreen(){
    resizeCanvas(window.innerHeight - window.wrapperTopPosition, window.innerWidth);
    
}

function downloadSegmentation(){
    //logDownload()
    exportMask(thectx);
    save_nifti(thectx);
}

