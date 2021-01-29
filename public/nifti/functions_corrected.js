/*


------------ imageLoad.js
loadNiftiFile
handleFileStream
checkIfPossibleMask
makeSlice
readNIFTI
initTypedData
readDicom
preventDropDefaults
(recheck all functions, major change)

------------ matrixMultiplications.js
showMatrixSimple
showMatrix
rotateMatrix
yawPitchRollToMatrix
mousePosMatrix
showMPRPointer
MPRPointerShort

------------ multilabel.js
lockLabel -> not changed, not relevant changes
unlockLabel -> not changed, not relevant changes
activateOtherLabelDiv -> not changed, not relevant changes
hexToRgb

------------ nifti-reader.js
updated nifti.compress function

------------ nv.js
resize2DImageFromPrediction
finalizePrediction
preprocess
selectCTSlToSlModel
selectKneeDeepFatModel
selectKneeDeepModel
selectIgorModel
selectKneeDeepGrade3Model -> added
selectKneeDeepGrade3Modelv2 -> added
selectCovid19Model
selectCerebellarModel
selectHippocampusModel
selectCTLiverMetsModel
selectPonsModel  
selectMSModel
selectCTLiverModel
selectCTLiver5SegModel
selectCTPancreasModel
selectCTLiverSSModel
selectCTSpleenModel
selectCTKidneyLeftSSModel
selectCTKidneyRightSSModel
selectCTVentriclesModel
selectCTBrainHematomaModel
selectCTBronchiModel
selectCTLungsModel
selectDeepGrow  **implemented
selectDGCTThorax  **implemented
selectDGCTPancreas  **implemented
selectDGLiverSegments
selectDGMRIAbdOrg  **implemented
selectDGProstateModel  **implemented
selectDGV2LymphNodes  **implemented
selectDGV2CTLiverTumorModel  **implemented
addSecondChannelDG
prepareTensorsForSS
addTwoChannelsSlToSl
predictCurrentSlice
resetPointerSize
changePixValAct -> used mine
changeSegVolumeShow -> used mine
drawCanvas
adjustWindowning
initIntensityOnFirstLoad -> review code

------------ otherFunctions.js
memorizeSlice
changeLabelValue
arrayFlipUpDown
arrayMirror
arrayRot90
arrayTransformAuto -> used mine because of mirrorHorizontal
rot90CSS -> uncomented and updated, my version
mirrorCSS
mirrorCSSHorizontal -> my function
changeCSSTransform -> used my own
meanOfArray
medianOfArray
stdOfArray
minMaxArray
segmToMaskData -> not changed, not relevant changes
thrsToMaskData -> not changed, not relevant changes
visualizeMaskData -> added change with the highlightMaskBoundaries new var
thresholdFunction
fillColorFromMousePos -> added this function
island2DFunction
island3DFromPointV2 -> added
changeMaskOpacity -> not changed same function in nv.js
changeWindowing -> new function

------------ softSlice.js
updated all to NiViewer.js file

------------ subSegmenting.js
no changes

------------ volumeAnalisys.js
not updated

*/