//future:

//make checkbox to naming instead of for value
//problem then is you won't know maskvalue
//evt. make people choose maskvalues when exporting



// var checkBoxValueCounter = 1;
// var checkBoxOldNumber = 1;



function addSegmentationLayer(segCode, makeValue=null, hexVal="random"){

  //segcodes empty
  if( !segCode || segCode === 0){
    segCode=['','','']
  }

  //if no makeValue specified count the existing layers
  if(!makeValue){
    makeValue = parseInt( $('#seg-layers-div .seg-layers').length) + 1;
  }

  //get the template html for the layer
  let segLayerTemplate = $('#templateSegLayer').html();
  //replace $$ with the number id of the layer (1, 2, 3, ...)
  segLayerTemplate = segLayerTemplate.replace(/\$\$/g, makeValue);
  //customize layer color
  let color = hexVal;
  
  if (hexVal=="random"){
    switch (makeValue) {
      case 1:
        color="#004B87";break;
      case 2:
        color="#FFCD00";break;
      case 3:
        color="#006a44";break;
      case 4:
        color="#c1272d";break;
      case 5:
        color="#00adbe";break;
      case 6:
        color="#a600b0";break;
      case 7:
        color="#cc6800";break;
      default:
        color = '#'+Math.floor(16**5 + Math.random()*(16**6-16**5)).toString(16);
    }
  }
   
  let $newLayer = $(segLayerTemplate);
  
  $newLayer.find('.color-picker').val(color);
  $newLayer.find('.seg-color').css('background-color', color);
  //append the layer to the container
  $('#seg-layers-div').append($newLayer);

  //set old values insegmentation types
  //codes
  $newLayer.find(`#type${makeValue}-value`).val(segCode[0])
  $newLayer.find(`#subtype${makeValue}-value`).val(segCode[1])
  $newLayer.find(`#modifier${makeValue}-value`).val(segCode[2])
  
  //text
  let segCodeText = translateSegCode(segCode[0], segCode[1], segCode[2])
  $newLayer.find(`#type${makeValue}-text`).text(segCodeText[0])
  $newLayer.find(`#subtype${makeValue}-text`).text(segCodeText[1])
  $newLayer.find(`#modifier${makeValue}-text`).text(segCodeText[2])

  checkBoxValueCounter++
  
  var rgb = hexToRgb(color)
  thectx.labels[makeValue] = {
    opacity : 255,
    locked : false,
    colormap : [rgb["r"], rgb["g"], rgb["b"]]
  }

  lockLabel(makeValue)
}





function lockLabel(labelNr){
  thectx.labels[labelNr].locked = true;
  $(`.seg-layers#div${labelNr}`).find('.seg-locked .fa-lock').removeClass('inactive');
  $(`.seg-layers#div${labelNr}`).find('.seg-locked .fa-lock-open').addClass('inactive');
  //document.getElementById("lockImage"+String(labelNr)).setAttribute("src", "./images/locked.png")
}
function unlockLabel(labelNr){
  thectx.labels[labelNr].locked = false;
  $(`.seg-layers#div${labelNr}`).find('.seg-locked .fa-lock').addClass('inactive');
  $(`.seg-layers#div${labelNr}`).find('.seg-locked .fa-lock-open').removeClass('inactive');
  //document.getElementById("lockImage"+String(labelNr)).setAttribute("src", "./images/unlocked.png")
}


function activateOtherLabelDiv(checkBoxCurrentNumber){
 
  let theDiv = $('#seg-layers-div .seg-layers#div' + checkBoxCurrentNumber); 
  let theCheckbox = theDiv.find('#checkbox' + checkBoxCurrentNumber);
  let theColorpicker = theDiv.find('#colorpicker' + checkBoxCurrentNumber);

  $('#seg-layers-div .seg-layers.selected').removeClass('selected');
  theDiv.addClass('selected');
 
  let rgb = hexToRgb(theColorpicker.val());
 
  thectx.labels.currentLabel = parseInt(checkBoxCurrentNumber)
  thectx.labels[checkBoxCurrentNumber].colormap = [rgb["r"], rgb["g"], rgb["b"]]
  
  try{    
    visualizeMaskData();
    draw(vis_canvas, posx, posy);
  } catch{}
}



//addSegmentationLayer(0,1,hexVal = "#004B87");
//addSegmentationLayer(0,2,hexVal = "#FFCD00");
//unlockLabel(1)
//activateOtherLabelDiv(1)

function hexToRgb(hex) {
  // Expand shorthand form (e.g. "03F") to full form (e.g. "0033FF")
  var shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
  hex = hex.replace(shorthandRegex, function(m, r, g, b) {
    return r + r + g + g + b + b;
  });

  var result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : null;
}
