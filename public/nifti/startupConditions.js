// let inputQuery = document.location.search
// var hasLoadedNifti = false

// var quizMode = false
// var quizInitialized = false
// var quizNextNr, quizQuestionsRemaining, quizScore
// var quizStartTime





// var lymphNodeStartupActivate = false
// startUpConditions.loadDeepGrow = false

// if (lymphNodeStartupActivate){
//     startUpConditions.hideAllText = true
//     startUpConditions.activateDG = true
//     startUpConditions.activateModel = "DGV2LymphNodeModel"
//     startUpConditions.openCT = true
//     startUpConditions.demoText = true
// }

function isCanvasSupported(){
    var elem = document.createElement('canvas');
    return !!(elem.getContext && elem.getContext('2d'));
}
// if (!isCanvasSupported()){
//     let span = document.createElement('span');
//     span.style.fontSize = '200%';
//     span.style.backgroundColor = "rgb(255,255,255)";
//     let text = document.createTextNode("Your browser seems to not support Canvas. MedSeg works best with Chrome.")
//     span.appendChild(text)
//     document.body.appendChild(span)
// }

// if (startUpConditions.activateModel){
//     if (startUpConditions.activateModel == "DGV2LymphNodeModel"){
//         selectDGV2LymphNodes()
//     }
// } else{
//     if (startUpConditions.loadDeepGrow){
//         selectDeepGrow()
//     }
// }

// if (startUpConditions.hideAllText){
//     document.getElementById("allText").style.visibility = 'hidden'
// }

// if (startUpConditions.activateDG){
//     DGInitialized = true
//     histryPointerSize = 20

//     thectx.labels.dgPos.opacity = parseInt(0.5*255);
//     thectx.labels.dgNeg.opacity = parseInt(0.5*255);
//     sizeOfCircle = 5
//     document.getElementById("pointerSizeText").value = 5;
// }

// if (startUpConditions.openCT){
//     //loadDemo('./demoCT.nii.gz')

//     startUpConditions.intensBaseline = -185
//     startUpConditions.intensDiv = 1.85;
// }

// if (startUpConditions.demoText){
//     let text = document.createTextNode("Requires Google Chrome to work and works best on computers with dedicated GPUs.")
//     document.body.appendChild(text)
//     text = document.createElement("br")
//     document.body.appendChild(text)


//     text = document.createTextNode("More information will be added and a more suitable CT abdomen chosen.")
//     document.body.appendChild(text)
//     text = document.createElement("br")
//     document.body.appendChild(text)
//     text = document.createTextNode("In short: move mouse over interesting structure (resembling a lymph node), press the left mouse button and hold it pressed until segmentation in blue appears. While holding the mouse pressed, you can move around the mouse or press and hold buttons 'w' or 's' to make the point larger or smaller. Wheel scroll changes slices and 'Delete' removes segmentation on current slice.")
//     document.body.appendChild(text)

//     text = document.createElement("br")
//     document.body.appendChild(text)
//     text = document.createTextNode("If you have any questions, I would be happy to respond through email (sakinis.tomas@gmail.com). Thanks for visiting and sorry about the current premature status.")
//     document.body.appendChild(text)

// }