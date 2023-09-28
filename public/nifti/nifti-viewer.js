// let thrSlider,
//     thrSliderMax,
//     thrSliderMin,
//     thrSliderSlice,
//     thrSliderSliceMin,
//     thrSliderSliceMax,
//     pointerSizeSlider,
//     maskOpacitySlider,
//     colorChangeInProgress = false,
//     segFileName = null, //if set in init means we're edting an existing segmentation
//     segmentationLoaded = false; //will be set to true once segmentation is loaded to prevent further loads
   





    //function _init(){
        //loadNiftiFile is in loadImage.js and requests a nifti file stream to the server by it's file path
        //loadNiftiFile(filePath)
        //the event ctxReady is triggered after image is loaded and triggered in imageLoad.js
        //document.addEventListener("ctxReady", _initAfterCtx, false);
        
    //}


    function _initAfterCtx(event){
     
        //this function is also called after the segmentation is loaded but in this case we don't need below code
        if(segmentationLoaded){
            //seg layers are loaded as they first appear in arraybuffer so they can be wrongly sorted (ex: mask 2 shows on first voxel then mask 1)
            //this function will sort correctly based on the mask numbers
            sortMaskLayerRows()
            return;
        }

        console.log('ctx ready');
        let ctx =  event.detail,
            maxVoxelValue,
            minVoxelValue,
            firstVoxel = true;

        //get max & min values for all voxel images loaded
        ctx.typedData.forEach(voxel => {
            if(voxel> maxVoxelValue || firstVoxel){
                maxVoxelValue = voxel;
            }
            if(voxel< minVoxelValue || firstVoxel){
                minVoxelValue = voxel;
            }
            if(firstVoxel) firstVoxel = !firstVoxel;

        });
       
       
     

        //max/min values as integer
        thrSliderMin = Math.floor(minVoxelValue);
        thrSliderMax = Math.ceil(maxVoxelValue);
        window.thrSliderStep = Math.round( Math.abs( window.thrSliderMin - window.thrSliderMax)/100);
       

        lowerThreshold = Math.floor(minVoxelValue);
        upperThreshold = Math.ceil(maxVoxelValue);
        $('#minThrText').val(lowerThreshold)
        $('#maxThrText').val(upperThreshold)
        
        //define a 100 steps interval
        //let step = 0.01;//Math.round( (upperThreshold-lowerThreshold)/100 );

        //initiate sliders
        //threshold
        if( typeof window.thrSlider === 'undefined'){
            //nifti image loaded so don't initiate the sliders again
                thrSlider = $("#thr").slider({
                id: "sliderThr",
                min: thrSliderMin,
                max: thrSliderMax,
                step: 1,
                range: true,
                value: [thrSliderMin, thrSliderMax],
                enabled:true,
                tooltip:'hide',
                //tooltip_position:'bottom'
            });
        
            //pointer size
            pointerSizeSlider = $("#pointerSizeText").slider({
                id: "slidePointerSizeText",
                min: 0.02,
                max: 500,
                step: 0.1,
                value: $("#pointerSizeText").val(),
                enabled:true,
                scale: 'logarithmic',
                tooltip:'show',
                tooltip_position:'bottom'
            });
            //mask OpacityS
            maskOpacitySlider = $("#maskOpacityText").slider({
                id: "slideMaskOpacityText",
                min: 0.1,
                max: 1,
                step: 0.1,
                value: $("#maskOpacityText").val(),
                enabled:true,
                tooltip:'show',
                tooltip_position:'bottom'
            });

            //ai slice threshold
            //$('#minSliceAiThrText').val( parseInt(thectx.slider.min || 0) );
            thrSliderSliceMin = parseInt(thectx.slider.min || 0) ;
            thrSliderSliceMax = parseInt(thectx.slider.max || 0) ;
            thrSliderSlice = $("#sliceThr").slider({
                id: "sliderSliceThr",
                min: thrSliderSliceMin,
                max: thrSliderSliceMax,
                step: 1,
                range: true,
                value: [thrSliderSliceMin, thrSliderSliceMax],
                enabled:true,
                tooltip:'hide',
                //tooltip_position:'bottom'
            });
       }
       

        $('#minSliceAiThrText').val(thrSliderSliceMin)
        $('#maxSliceAiThrText').val(thrSliderSliceMax)



        // console.log('seg list', segList);
        // if( segList.length ){
        //     showLoadSegmentationDialog()
        // }


        //turn threshold range on by default
        if( !$('#threshChBox').is(":checked")){    
            $('#threshChBox').prop("checked", true)  
        } 


        const slice = thectx.slider.value;
        const sliceSize = thectx.sliceSize;
        const sliceOffset = sliceSize * slice;
        const thisslice = thectx.typedData.slice(sliceOffset,sliceOffset+sliceSize)

       
        initIntensityOnFirstLoad(thectx.typedData);



        //because canvas ocupies fullscreen we need to adjust initialy the zoom and position of the image so that it dosen't overscale behond screen limits
        //centerImageAndFitToAvailableSpace();

    }

    



    //disable key shortcuts on nifti viewer when confirm box is opened (or some modals)
    // $('body').on('keydown', function(e) {
    //     console.log('mouse over canvas', mouse_over_canvas)
    //     //confirm dialog is opened
    //     if( $('.jconfirm').length ){
    //         e.stopPropagation()
    //     }
    //     //bootstrap modal already opened
    //     if( ($('#segmentationTypes').data('bs.modal') || {})._isShown){
    //         e.stopPropagation()
    //     }
    // });






    //enable/disable threshold slider
    //on by default
    // $('#threshChBox').on('change', function(){
    //    if( $(this).is(':checked')){
    //         //checked
    //        $('#thr').slider('enable');
    //        thrSlider.slider('setValue',[thrSlider.slider('getValue')[0],thrSlider.slider('getValue')[1]], true, true);
    //    }else{
    //        //unchecked
    //        $('#thr').slider('disable');
    //        $('#minThrText').val(lowerThreshold);
    //        $('#maxThrText').val(upperThreshold);
    //        changeThresh();
    //    }
    // })




    //reset ai slice threshold //NOT USED
    // $('#aiSliceResetThreshold').on('click', function(e){
    //     thrSliderSlice.slider('setValue',[thrSliderSliceMin, thrSliderSliceMax], true, true);
    // })

   

    //threshold ai slide event
    // $("#sliceThr").on("slide", function($slider) {
    //    let sliderValue = $slider.value; 
    //    $('#minSliceAiThrText').val(sliderValue[0]);
    //    $('#maxSliceAiThrText').val(sliderValue[1]);
    // });
    //with change we can know the old value and the new value and detect eather the min or max value has changed
    // $("#sliceThr").on('change', function(event){
    //     const {oldValue, newValue} = event.value;
    //     if( oldValue[0] !== newValue[0] ){
    //         changeSlice(newValue[0]);
    //     }else if( oldValue[1] !== newValue[1] ){
    //         changeSlice(newValue[1]);
    //     }
    // });


    // //threshold min input box change
    // $('#minSliceAiThrText').on('input', function(event){
         
    //     let value = $(this).val();
    //     if( !isNaN(value) && value !== ''){
    //         thrSliderSlice.slider('setValue',[ parseInt(value), thrSliderSlice.slider('getValue')[1]], false, true);
    //         changeSlice(parseInt(value))
    //     }
    // })
    // $('#maxSliceAiThrText').on('input', function(e){
      
    //     let value = $(this).val();
    //     if( !isNaN(value) && value !== ''){
    //         thrSliderSlice.slider('setValue',[thrSliderSlice.slider('getValue')[0], parseInt(value)], false, true);
    //         changeSlice(parseInt(value))
    //     }
    // })


    // //sets current slice to the min or max threshold ai values so that the user can navigate throught the slices normally and set the corresponding min or max
    // $('.sliceAiThrGroup .append-btn').on('click', function(){
    //     //get the input next to the button clicked
    //     const $thisInput = $(this).closest('.input-group').find('input');
    //     //set the current slice to this input
    //     $thisInput.val(thectx.slider.value);
    //     //get the other one
    //     const $otherInput = $('.sliceAiThrGroup input').not($thisInput);
    //     //array with the range sorted in ascending order
    //     const range = [parseInt($thisInput.val()), parseInt($otherInput.val())].sort(function(a, b){return a-b});
    //     //set the slider range with the current values (one of them changed)
    //     console.log(range);
    //     thrSliderSlice.slider('setValue', [range[0], range[1]], false, true);
    // })



    // //reset threshold
    // $('#resetThreshold').on('click', function(e){
    //     thrSlider.slider('setValue',[thrSliderMin,thrSliderMax], true, true);
    // })


    // //threshold slide event
    // $("#thr").on("slide", function($slider) {
    //    let sliderValue = $slider.value; //[-2345, 3456]
    //    $('#minThrText').val(sliderValue[0]);
    //    $('#maxThrText').val(sliderValue[1]);
    //    changeThresh();
    // });


    // //threshold min input box change
    // $('#minThrText').on('input', function(event){
         
    //     let value = $(this).val();
    //     if( !isNaN(value) && value !== ''){
    //         thrSlider.slider('setValue',[ parseFloat(value), thrSlider.slider('getValue')[1]], false, true);
    //     }
    // })
    // $('#maxThrText').on('input', function(e){
      
    //     let value = $(this).val();
    //     if( !isNaN(value) && value !== ''){
    //         thrSlider.slider('setValue',[thrSlider.slider('getValue')[0], parseFloat(value)], false, true);
    //     }
    // })



    // //reset pointer size
    // $('#resetPointerSize').on('click', function(e){
    //     resetPointerSize(); //original function, sets size to 20
    //     //sync the size on the input with the one in the slider
    //     pointerSizeSlider.slider('setValue',$('#pointerSizeText').val());
    // })


    // //threshold slide event
    // $("#pointerSizeText").on("slide", function($slider) {
    //   changePointerSize();
    // });



    // //reset mask opacity
    // $('#resetMaskOpacity').on('click', function(e){
    //     resetMaskOpacity(); //original function, sets size to 20
    //     //sync the size on the input with the one in the slider
    //     maskOpacitySlider.slider('setValue',$('#maskOpacityText').val());
    // })



    // //threshold slide event
    // $("#maskOpacityText").on("slide", function($slider) {
    //     changeMaskOpacity();
    // });





    // //toggle on/off button with sync to checkbox target
    // $('.toolbar-toggle-btn').on('click', function(){
       
    //     let value = $(this).data('toggle-value');
    //     let target = $(this).data('toggle-targetid');
    //     //hide one and show the other by toggling inactive in both buttons
    //     $(this).parent().find('.toolbar-toggle-btn').toggleClass('inactive');
    //     //sync to hidden checkbox that controls other functions
    //     $('#'+target).prop( "checked", value).trigger('change');
    // });





    // //make label next to the toggle button act like the active button when clicked
    // $('.toolbar-toggle-btn-label').on('click', function(){
    //     $(this).parent().find('.toolbar-toggle-btn').not('.inactive').trigger('click');
    // });







    // $('#saveSegmentationButton').on('click', function(){
    //     //create the buttons object so it can have an optional button to overwrite current segmentation
    //     let buttons = {
    //         formSubmit: {
    //             text: 'Save',
    //             btnClass: 'btn btn-red pb-1 pt-2',
    //             action: function () {
    //                 var name = this.$content.find('.saveSegmentationInputName').val();
    //                 if(!name){
    //                     $.alert('provide a valid name');
    //                     return false;
    //                 }
    //                 uploadSegmentationFile(name, false) //don't override existing segmentation (if exists)
    //             }
    //         }
           
    //     }

    //     //when a segmentation exists we can override the file
    //     if( segFileName ){
    //         buttons.overide = {
    //             text: 'Save (overwrite)',
    //             btnClass: 'btn btn-default pb-1 pt-2',
    //             action: function () {
    //                 var name = this.$content.find('.saveSegmentationInputName').val();
    //                 if(!name){
    //                     $.alert('provide a valid name');
    //                     return false;
    //                 }
    //                 uploadSegmentationFile(name, true) //override existing segmentation
    //             }
    //         }
    //     }

    //     buttons.cancel= {
    //         text: 'Cancel',
    //         btnClass: 'btn btn-default pb-1 pt-2'
    //         //close
    //     }

    //     //get dialog template
    //     let contentConfirm = $('#saveSegmentationModal').html()
    //     //get the segmentation loaded
    //     const loadedSeg = segList.find(s => s.fileName === segFileName)
    //     //update the title input
    //     if(loadedSeg){
    //         contentConfirm = contentConfirm.replace(/\$\$/g, loadedSeg.studyPrettyName)
    //     }else{
    //         contentConfirm = contentConfirm.replace(/\$\$/g, 'My segmentation')
    //     }
    //     console.log(contentConfirm)
    //     $.confirm({
    //         columnClass: 'col-lg-6 col-md-8 col-sm-12',
    //         title: 'Save Segmentation Mask',
    //         content:  contentConfirm,
    //         buttons: buttons
    //     });
       
    // })
    







    //was #saveSegmentationButton
    function uploadSegmentationFile(studyPrettyName, override=false){

        for (var p=0; p<thectx.segData.length; p++) {
            thectx.maskData[p] = thectx.segData[p];
        }
        thectx.maskImage = thectx.maskData.buffer;

        var data = [
            new Uint8Array(temp_nii_header,0,temp_nii_header.length),
            new Uint8Array(thectx.maskImage,0,thectx.maskImage.length)
        ];

        var blob = new Blob(data);
        
        


        //get the segmentation map from the layers in the panel
        // let segMap = []
        // $('#seg-layers-div .seg-layers').each( (i, layer) => {
        //     let maskNumber = $(layer).data('seg-number')
        //     if(!maskNumber) return true

        //     segMap.push({
        //         maskNumber: $(layer).data('seg-number'), //maskNumber
        //         maskColor: $(layer).find(`#colorpicker${maskNumber}`).val(), //color
        //         segType: $(layer).find(`#type${maskNumber}-value`).val(), //type
        //         segSubtype: $(layer).find(`#subtype${maskNumber}-value`).val(), //subtype
        //         segModifier: $(layer).find(`#modifier${maskNumber}-value`).val(), //modifier
        //     })
        // })
       
        // let formData = new FormData();
        // formData.append('file', blob, 'seg.nii');
        // formData.append('segMap', JSON.stringify(segMap));
        // formData.append('studyPrettyName', studyPrettyName);
        // //overwrite the existing segmentation file
        // if( override) {
        //     formData.append('segFileName', segFileName);
        // }
        

        // let url = `/resources/nifti/upload-seg/${fileId}`;
        
        // fetch(url, {
        //     method: 'POST',
        //     body: formData,
        // }).then( response => {
        //     if(!response.ok){
        //         console.log(response)
        //         $.dialog({title: 'Save segmentation error', content: 'Please, try again later', backgroundDismiss: true});
        //     }else{
        //         $.dialog({title: 'Segmentation saved', content: '', backgroundDismiss: true})
        //     }
           
           
        // }).catch( error => {
        //     $.alert('unexpected error occoured');
        // });

    }













    //click (select) on the segmentation layers
    // $('#seg-layers-div').on('click', '.seg-layers', function(e){
        
    //     let $clickedElement = $(e.target);

    //     if($clickedElement.hasClass('mask-value-div')){
    //         //deselect other layers
    //         $('.seg-layers.selected').removeClass('selected');

    //         let segNumber = $(this).data('seg-number');
    //         //select this layer
    //         $(`.seg-layers[data-seg-number='${segNumber}']`).addClass('selected');

    //         lockLabel(thectx.labels.currentLabel);
    //         activateOtherLabelDiv(segNumber);
    //         unlockLabel(thectx.labels.currentLabel);
    //         thectx.DG.full.fill(0);
    //         draw(vis_canvas, posx, posy);
    //     }else{
    //         //buttons are handled separately
    //         e.preventDefault();
    //         return;
    //     }
    // });

    // //the div inside the layer with the labels also selects the layer
    // $('#seg-layers-div').on('click', '.seg-layers .segmentation-labels', function(e){
    //     e.stopPropagation();
    //     $(this).closest('.mask-value-div').trigger('click');
    // });
    // //same for mask value
    // $('#seg-layers-div').on('click', '.seg-layers .mask-value', function(e){
    //     e.stopPropagation();
    //     $(this).closest('.mask-value-div').trigger('click');
    // });
    
    
    // $('#seg-layers-div').on('click', '.seg-select-type', function(){
    //     const   layerCont = $(this).closest('.seg-layers')
    //             maskNumber = layerCont.data('seg-number')
    //             maskType = layerCont.find(`#type${maskNumber}-value`).val()
    //             maskSubtype = layerCont.find(`#subtype${maskNumber}-value`).val()
    //             maskModifier = layerCont.find(`#modifier${maskNumber}-value`).val()
       
    //     //set the mask number in hidden input of modal so we can get back to the mask being edited after it's closed
    //     $('#segmentation-selected-mask-value').val(maskNumber)

    //     //select the mask values previously set
    //     if( maskType ){
    //         $(`#segmentationTypes .list-group-item.list-type[data-value="${maskType}"`).addClass('selected')
    //     }
    //     if( maskSubtype ){
    //         $(`#segmentationTypes .list-group-item.list-subtype[data-value="${maskSubtype}"`).addClass('selected')
           
    //     }
    //     if( maskModifier ){
    //         $(`#segmentationTypes .list-group-item.list-modifier[data-value="${maskModifier}"`).addClass('selected')
    //     }
        

    //     $('#segmentationTypes').modal()
    // })




    // //click in color layer to choose new color (don't need to do anything because it's default behaviour)
    // $('#seg-layers-div').on('click', '.color-picker', function(e){
    //     e.stopPropagation();
    //     // console.log( $(this).parent().find('input.color-picker'));
    //     // $(this).parent().find('input.color-picker').trigger('input');
        
    // });


    // //color has been choosen
    // $('#seg-layers-div').on('input', '.color-picker', function(e){
    //     let layerNumber = $(this).closest('.seg-layers').data('seg-number');
        
    //     if ( !colorChangeInProgress ){
    //         colorChangeInProgress = true;
    //         var rgb = hexToRgb($(this).val());
            
    //         thectx.labels[layerNumber].colormap = [rgb["r"], rgb["g"], rgb["b"]]
    //         $(this).closest('.seg-color').css('background-color',$(this).val());
    //         visualizeMaskData();
    //         draw(vis_canvas, posx, posy);
    //         setTimeout(function(){
    //           colorChangeInProgress = false;
    //         },0)
    //       }
    // });



    // //lock segmentation layer
    // $('#seg-layers-div').on('click', '.seg-clear', function(e){
        
    //     let segNumber = $(this).closest('.seg-layers').data('seg-number');

    //     //select this layer
    //     lockLabel(thectx.labels.currentLabel);
    //     activateOtherLabelDiv(segNumber);
    //     unlockLabel(thectx.labels.currentLabel);
    //     thectx.DG.full.fill(0);

    //     var slice = thectx.slider.value;
    //     var sliceSize = thectx.sliceSize;
    //     var sliceOffset = sliceSize * slice;

    //     try{
    //         for (var p=0; p<sliceSize; p++){
    //             var value = thectx.DG.full[sliceOffset+p]
    //             if (value!=0){
    //                 thectx.DG.full[sliceOffset+p] = 0
    //             }   
    //         }
    //     }catch{}

    //     for (var p=0; p<sliceSize; p++){
    //         var value = thectx.segData[sliceOffset+p]
    //         if (value!=0){
    //             var segValueOfVoxel = thectx.segData[sliceOffset+p]
    //             if (segValueOfVoxel>0){
    //                 var lockedStatus = thectx.labels[segValueOfVoxel].locked
    //                 if (!lockedStatus){
    //                     thectx.segData[sliceOffset+p] = 0
    //                 }
    //             }
    //         }
    //     }
    //     visualizeMaskData()
    //     draw(vis_canvas, posx, posy);
    //     activateOtherLabelDiv(segNumber);
    // });





    // $('#seg-layers-div').on('click', '.seg-delete', function(){
    //     //1 layer must exist
    //     if( $('#seg-layers-div .seg-layers').length === 1 ) return;

    //     let segNumber = $(this).closest('.seg-layers').data('seg-number');

    //     //make a copy of the labels in ctx
    //     let ctxLabels = Object.assign({}, thectx.labels);

    //     delete thectx.labels[segNumber.toString()];
    //     $(`#seg-layers-div #div${segNumber}`).detach();
    //     //correct checkBoxValueCounter
    //     checkBoxValueCounter--

    //     //delete the mask value from segdata
    //     thectx.segData = thectx.segData.map (p =>{
    //         return p === segNumber ? 0 : p;
    //     });  
       
    //     var slice = thectx.slider.value;
    //     var sliceSize = thectx.sliceSize;
    //     var sliceOffset = sliceSize * slice;
       
    //     //correct old numbers
    //     $('#seg-layers-div .seg-layers').each( function(i, layer){
    //         let oldNumber = $(layer).data('seg-number');
    //         let newNumber = i + 1;
           
    //         //save segmentation codes selected
    //         //codes
    //         let segCodes = [
    //             $(layer).find( `#type${oldNumber}-value`).val(),
    //             $(layer).find( `#subtype${oldNumber}-value`).val(),
    //             $(layer).find( `#modifier${oldNumber}-value`).val()
    //         ]

    //         if(oldNumber === newNumber) return true; //continue

    //         thectx.labels[newNumber.toString()] = ctxLabels[oldNumber.toString()];
    //         if( typeof thectx.labels[oldNumber.toString()] !== 'undefined' ){
    //             delete thectx.labels[oldNumber.toString()];
    //         }

    //         try{
    //             thectx.DG.full = thectx.DG.full.map (p =>{
    //                 return p === oldNumber ? newNumber : p;
    //             });
    //         }catch{}
            
    //         thectx.segData = thectx.segData.map (p =>{
    //             return p === oldNumber ? newNumber : p;
    //         });
           
    //         //save color
    //         let oldColor = $(layer).find('.color-picker').val();
    //         $(layer).detach();
    //         //every time a layer is deleted we need to correct this (consider using some other mean to obtain this value like a function)
    //         checkBoxValueCounter--
    //         addSegmentationLayer(segCodes,newNumber,oldColor);
    //     });
        
        
       
        

    //     //select first layer
    //     thectx.labels.currentLabel = 1;
    //     $($('#seg-layers-div .seg-layers')[0]).find('.mask-value-div').trigger('click');

    //     visualizeMaskData();
    //     draw(vis_canvas, posx, posy);
    //     activateOtherLabelDiv(1);
    // });




    // //select/unselect rows from seg list dialog
    // $('body').on('click', '.seg-load', function(){
    //     $('.seg-load').not($(this)).removeClass('selected')
    //     $(this).toggleClass('selected')
        
    //     if( $('.seg-load.selected').length){
    //         $('.seg-load-button').prop('disabled', false)
    //     }else{
    //         $('.seg-load-button').prop('disabled', true)
    //     }
      
    // })

    

    // //close some modals (moved this function here because more elements with class close would disrupt the behaviour of original functions)
    // $('.close').on('click', function(){
    //     $(this).closest('.modal').hide()
    // })



    // //search in segmentation label select (only subtypes)
    // $("#segmentationTypesSearch").on("keyup", function() {
    //     //searched text
    //     var value = $(this).val().toLowerCase();
    //     $("#segmentationTypes li.list-group-item.list-subtype").not('.disabled').filter(function() {
    //         //don't filter selected items
    //         if( !$(this).hasClass('selected') ){
    //             $(this).toggle( $(this).text().toLowerCase().indexOf(value) > -1)
    //         }
    //     });
    //     //scroll subtype div to show selected element
    //     scrollSubtypeDivToShowSelected()
    // });










    // //toggle selection in segmentation list select
    // $('#segmentationTypes .list-group-item').on('click', function(){
    //     $(this).siblings().removeClass('selected')
    //     $(this).toggleClass('selected')
        

    //     //type selected
    //     let typeSelected = $('#segmentationTypes .list-group-item.list-type.selected').data('value')
    //     let subtypeSelected = $('#segmentationTypes .list-group-item.list-subtype.selected').data('value')
    //     let modifierSelected = $('#segmentationTypes .list-group-item.list-modifier.selected').data('value')

    //     //clicked type 
    //     if( $(this).hasClass('list-type')){
    //         //$('#segmentationTypes .list-group-item.list-subtype.selected').removeClass('selected')
    //         //$('#segmentationTypes .list-group-item.list-modifier.selected').removeClass('selected')

    //         //is selected
    //         if( typeSelected ){
    //             $('#segmentationTypes .list-group-item.list-subtype').each(function(i, el){
    //                 if( $(el).data('type') == typeSelected ){
    //                     $(el).removeClass('disabled')
    //                 }else{
    //                     $(el).removeClass('selected')
    //                     $(el).addClass('disabled')
    //                 }
    //             })

    //         //unselected
    //         }else{
    //             $('#segmentationTypes .list-group-item.list-subtype').each(function(i, el){
    //                 $(el).removeClass('selected')
    //                 $(el).removeClass('disabled')
    //             }) 
    //         }
            
    //         //remove selected modifier and hide modifier (only show when )
    //         //also if type and subtype are selected we should check if modifiers exist for this subtype
    //         if( $('#segmentationTypes .list-group-item.list-subtype.selected').length ){
        
    //             let subType = getSegSubtype(typeSelected, subtypeSelected)

    //             if( subType && subType.modifier){
    //                 let modifiers = subType.modifier.map(s=>s.code) //['234234','23423423',...]
                    
    //                 $('#segmentationTypes .list-group-item.list-modifier').each(function(i, mod){
                      
    //                     if( modifiers && modifiers.includes( $(mod).data('value').toString() ) ){
    //                         $(mod).removeClass('disabled')
    //                     }else{
    //                         $(mod).addClass('disabled')
    //                     }
    //                 })

    //             }else{
    //                $('#segmentationTypes .list-group-item.list-modifier').addClass('disabled') 
    //             }
    //         }else{
    //             $('#segmentationTypes .list-group-item.list-modifier').addClass('disabled')
    //             $('#segmentationTypes .list-group-item.list-modifier').removeClass('selected')
    //         }

    //         //make sure the search text filters visible subtypes 
    //         $("#segmentationTypesSearch").trigger('keyup')
    //         //scroll subtype div to show selected element
    //         scrollSubtypeDivToShowSelected()
           

    //     //clicked subtype
    //     }else if( $(this).hasClass('list-subtype')){
            
    //         //$('#segmentationTypes .list-group-item.list-type.selected').removeClass('selected')
    //         $('#segmentationTypes .list-group-item.list-modifier.selected').removeClass('selected')

    //         //is selected
    //         if( subtypeSelected ){
    //             let typeInSubtype = $('#segmentationTypes .list-group-item.list-subtype.selected').data('type')
    //             $(`#segmentationTypes .list-group-item.list-type[data-value="${typeInSubtype}"`).addClass('selected')
    //             $('#segmentationTypes .list-group-item.list-subtype').each(function(i, el){
    //                 if( $(el).data('type') == typeInSubtype ){
    //                     $(el).removeClass('disabled')
    //                 }else{
    //                     $(el).addClass('disabled')
    //                 }
    //             })

    //             let subType = getSegSubtype(typeInSubtype, subtypeSelected)
            
    //             if( subType && subType.modifier){
    //                 let modifiers = subType.modifier.map(s=>s.code) //['234234','23423423',...]
                    
    //                 $('#segmentationTypes .list-group-item.list-modifier').each(function(i, mod){
                      
    //                     if( modifiers && modifiers.includes( $(mod).data('value').toString() ) ){
    //                         $(mod).removeClass('disabled')
    //                     }else{
    //                         $(mod).addClass('disabled')
    //                     }
    //                 })

    //             }else{
    //                $('#segmentationTypes .list-group-item.list-modifier').addClass('disabled') 
    //             }
            
    //         //unselected
    //         }else{
    //             $('#segmentationTypes .list-group-item.list-modifier').addClass('disabled') 
    //         }
    //     }

        


    //     typeSelected = $('#segmentationTypes .list-group-item.list-type.selected').data('value')
    //     subtypeSelected = $('#segmentationTypes .list-group-item.list-subtype.selected').data('value')
    //     modifierSelected = $('#segmentationTypes .list-group-item.list-modifier.selected').data('value')

    //     segCodeText = translateSegCode(typeSelected, subtypeSelected, modifierSelected)
      
    //     //write result in footer badges
    //     $('#segmentationTypes .seg-footer-type').html(segCodeText[0])
    //     $('#segmentationTypes .seg-footer-subtype').html(segCodeText[1])
    //     $('#segmentationTypes .seg-footer-modifier').html(segCodeText[2])

    // })


    // //segmentation type/subtype/modifier was selected
    // $('#segmentation-select-button').on('click', function(){
    //     let segCode = [
    //         $('#segmentationTypes .list-group-item.list-type.selected').data('value') || '',
    //         $('#segmentationTypes .list-group-item.list-subtype.selected').data('value') || '',
    //         $('#segmentationTypes .list-group-item.list-modifier.selected').data('value') || ''
    //     ] //ex: [85756007, 360592004, ""]

    //     segCodeText = translateSegCode(segCode[0], segCode[1], segCode[2]) //ex: ["Tissue", "Systemic vein", ""]

    //     //get the mask value we're editing
    //     let maskNumber = $('#segmentation-selected-mask-value').val()
    //     //mask values start at 1
    //     if(maskNumber){
    //         //codes
    //         $(`#type${maskNumber}-value`).val(segCode[0])
    //         $(`#subtype${maskNumber}-value`).val(segCode[1])
    //         $(`#modifier${maskNumber}-value`).val(segCode[2])
    //         //text
    //         $(`#type${maskNumber}-text`).text(segCodeText[0])
    //         $(`#subtype${maskNumber}-text`).text(segCodeText[1])
    //         $(`#modifier${maskNumber}-text`).text(segCodeText[2])
    //     }

    //     //close modal
    //     $('#segmentationTypes').modal('hide')
    // })





    // //when modal segmentation select closes clean the selection and search box
    // $('#segmentationTypes').on('hidden.bs.modal', function (e) {
    //     //clear the segmentation modal select
    //     $('#segmentationTypes .list-group-item.list-type.selected').removeClass('selected')
    //     $('#segmentationTypes .list-group-item.list-subtype.selected').removeClass('selected')
    //     $('#segmentationTypes .list-group-item.list-modifier.selected').removeClass('selected')
    //     $("#segmentationTypesSearch").val('').trigger('keyup')
    //     $('#segmentation-selected-mask-value').val('')
    // })


    // //when modal segmentation select shows scroll subtype to selected if any or show first one
    // $('#segmentationTypes').on('shown.bs.modal', function (e) {
    //     scrollSubtypeDivToShowSelected()
    // })



    // $('.minimize-left-panel').on('click', function(){
    //     $(this).closest('.toolbar-panel').addClass('minimize');
    // });
    // $('.maximize-left-panel').on('click', function(){
    //     $('#toolbar-left').removeClass('minimize');
    // });
    // $('.minimize-right-panel').on('click', function(){
    //     $(this).closest('.toolbar-panel').addClass('minimize');
    //     //move slider to the right border of the screen
    //     const currentRight = parseInt($('#myRange').css('right').slice(0,-2));
    //     const newRight = String(currentRight - toolbarWidth)+'px';
    //     $('#myRange').css('right', newRight);
    // });
    // $('.maximize-right-panel').on('click', function(){
    //     $('#toolbar-right').removeClass('minimize');
    //     //move slider back to original position on the left to the right panel
    //     const currentRight = parseInt($('#myRange').css('right').slice(0,-2));
    //     const newRight = String(currentRight + toolbarWidth)+'px';
    //     $('#myRange').css('right', newRight);
    // });

    // //ai model changed, need to load it again
    // $('#aiModelSelect').on('change', function(){
    //     //reset model progress
    //     resetProgressMeter();
    //     //hide ai standard panel
    //     $('.ai-standard').hide();
    //     //hide ai deepgrow panel
    //     $('.ai-deep-grow').hide();
    // })





















function toggleDeepgrow(){
    //ignore when there is no deepgrow model selected
    if (deepGrowModel.name!="none"){
        
        DGInitialized = !DGInitialized
        
        if (!DGInitialized){
            //was on but now it's off
            $('#toggleDeepgrow').addClass('btn-outline-info').removeClass('btn-info').text('Turn On');

            sizeOfCircle = parseFloat(histryPointerSize);
            document.getElementById("pointerSizeText").value = sizeOfCircle.toFixed(2)
            
            setTimeout( function(){
                DGActivated = false;
                DGInitialized = false;
                draw(vis_canvas, posx, posy)
            },0)
        
        }else{
            //was off but now it's on
            $('#toggleDeepgrow').removeClass('btn-outline-info').addClass('btn-info').text('Turn Off');
            
            histryPointerSize = sizeOfCircle
            sizeOfCircle = 5*(thectx.cols/512);
            document.getElementById("pointerSizeText").value = sizeOfCircle.toFixed(2)    
            draw(vis_canvas, posx, posy)
        }
    }
}







function centerImageAndFitToAvailableSpace(){
    return;
    //find correct scale to not crop the image
    const viewportCol = document.getElementById("viewport");
    const maxWidth = viewportCol.clientWidth 
    const maxHeight = viewportCol.clientHeight

    let H, W, scaleX, scaleY;
   
    if (rotationCSS==90 || rotationCSS==270){
        W = window.thectx.canvasHeight;
        H = window.thectx.canvasWidth;
       
    }else{
        H = window.thectx.canvasHeight;
        W = window.thectx.canvasWidth;
       
    }
    
    scaleX = maxWidth / W
    scaleY = maxHeight / H
    // const scaleX = maxWidth / W
    // const scaleY = maxHeight / H
    
//console.log('maxWidth/maxHeight  ', maxWidth, ' / ', maxHeight)
//console.log('W/H  ', W, ' / ', H)
//console.log('scaleX/scaleY  ', scaleX, ' / ', scaleY)

    window.translationX = 0;
    window.translationY = 0;
    window.scaleValue = Math.min(scaleX, scaleY);
    drawCanvas(window.thectx)

    return;
    //the space between left and right panel and top nav bar nad bottom page
    //if we consider both toolbars then 1 should be replaced by 2 but then translationX would need to increase to center the image
    let availableWidth = window.innerWidth - ( 2 * gapSize ) - ( 1 * toolbarWidth ) - sliderWidth; 
    let availableHeight = window.innerHeight - wrapperTopPosition - gapSize;
    
    //this is the actual canvas size which will be at least the window dimention (1 of the axes will be larger in order to maintain aspect ratio)
    let canvasWidth = thectx.canvasWidth;
    let canvasHeight = thectx.canvasHeight;
    
    //scale according to the minimum factor that allows to both width and height to fit available space
    scaleValue = Math.min( (availableWidth/canvasWidth), (availableHeight/canvasHeight));
   
    
    //after scaling the image will have this size in pixels
    let scaledImageWidth = thectx.canvas.width * scaleValue;
    let scaledImageHeight = thectx.canvas.height * scaleValue;

    //find the translation of the image in canvas coordinates (has a width/height defined by the image itself)
    let dx = (thectx.canvas.width * toolbarWidth / window.innerWidth);
    //because the image is scaled then this translation will need to be scaled too
    dx /= scaleValue;

    //find the translation of the image in canvas coordinates (has a width/height defined by the image itself)
    let dy = 0;
    //because the image is scaled then this translation will need to be scaled too
    //dy /= scaleValue;

    posx = 0;
    posy = 0;
    
    translationX = 0;
    translationY = 0;
    
    //console.log(availableWidth, canvasWidth, scaleValue, scaledImageWidth, thectx.canvas.width, dx, dy)
    drawCanvas(thectx); 
}








function scrollSubtypeDivToShowSelected(){
    //selected subtype
    let selectedSubtype = $('#segmentationTypes li.list-group-item.list-subtype.selected')
    //scrollable div for subtypes 
    let subtypeDiv = $('#segmentationTypes li.list-group-item.list-subtype').first().closest('.type-column')
    
    //there is a subtype selected
    if( $(selectedSubtype).length ){
        //scroll so that the selected element is visible in the subtype div
        $(subtypeDiv)[0].scrollTop = $(selectedSubtype)[0].offsetTop - 52
    }else{
        //scroll to top
        //$(subtypeDiv)[0].scrollTop = 0
    }
}



//sort mask layers by mask number
function sortMaskLayerRows(){

    var cont = $("#seg-layers-div")
    var arr = $.makeArray(cont.children(".seg-layers"))

    arr.sort(function(a, b) {
        return +$(a).data('seg-number') - $(b).data('seg-number')
    });

    $("#seg-layers-div .seg-layers").detach()
  
    $.each(arr, function() {
        cont.append(this)
    });
}








// var prediction;
// //request segmentation with keras prediction model
// async function startPrediction(){
//     //fileId is passed by the backend
//     console.log('start prediction, waiting for server to respond...')

//     //commented times spent on 1 DG prediction on my laptop
//     var imageData = uns_ctx.getImageData(0,0,thectx.cols,thectx.rows);
//     imageData = JSON.stringify(imageData);
//      //var preProcessedImage = preprocess(imageData, false);

//     const options = {
//         method: 'GET',
//         headers: {
//           'Accept': 'application/json',
//           'Content-Type': 'application/content-stream'
//         }
//     };

//     let allChucks=[]
//     const response = await fetch(`/ai/predict/${fileId}/mri_t2_prostate`, options)
//     console.log(response);
//     const reader = response.body.getReader();

      
//     while (true) {
//         const { value, done } = await reader.read();
//         if (done) break;
//         let len = allChucks.length;
//         for(i = 0; i < value.length; i++){
//             allChucks[len + i] = value[i];
//         }
//     }

//     prediction = new Uint8Array(allChucks);
     
//     modelPrediction = arrayTransformAuto(prediction, thectx.rows, thectx.cols, true)
//     let total = modelPrediction.length
//     for (var p=0; p<total; p++){
//         if (modelPrediction[p]>0.5){
//             thectx.segData[p] = thectx.labels.currentLabel

//         }else{
//             thectx.segData[p] = 0
//         }
//     }
//     visualizeMaskData()
//     draw(vis_canvas,posx, posy)
// }






//force canvas to show a specific slice value
function changeSlice(sliceNumber){
    if(sliceNumber < thrSliderSliceMin || sliceNumber > thrSliderSliceMax) return;
    thectx.slider.value = parseInt(sliceNumber);
    thectx.slider.oninput()
}







//var webWorker;
//run selected model on current slice (replaces "p" key event)
function startAIpredictOnCurrentSlice(){
    //consider using webworker to do the tf calculations like following
    // if (typeof(Worker) !== "undefined") {
    //     if (typeof(webWorker) == "undefined") {
    //         webWorker = new Worker("/js/nifti/ww_predictSlice.js");
    //         webWorker.postMessage({
    //              modelName: 'something',
    //              thectx: 'thectx',
    //              start: true
    //         })

    //         webWorker.onmessage = function(event) {
    //             console.log(event.data.loadingModel);
    //         };
    //     }else{
    //         webWorker.terminate();
    //         webWorker = undefined;
    //     }
       
    // } else {
    //     console.error('no web worker support')
    // }

    if (selectedModel.name!="none"){
        if (thectx.memorySeg){
            memorizeSlice()
        }
        selectedModel.neighborSlice=0
        tf.tidy(() => {predictCurrentSlice(selectedModel, windowedImageDataPredicting)});
        drawCanvas(thectx);
    }
}




//run selected model on current slice (replaces "p" key event)
function startAIpredictOnSliceRange(){
    if (selectedModel.name!="none"){
        //get min and max values in selected range
        const selectedRange = thrSliderSlice.slider('getValue');
        //correct the range in case manually input values exceed the max or min values
        const toSlice = Math.min(selectedRange[1], thectx.slider.max);
        const fromSlice = Math.max(selectedRange[0], thectx.slider.min);
        
        for (var i = fromSlice; i <= toSlice; i++){
            changeSlice(i);
            //console.log(`predicting slice ${i}`);
            tf.tidy(() => {predictCurrentSlice(selectedModel, windowedImageDataPredicting, sync=true)});
        }

        drawCanvas(thectx);
    }
}



function startAIpredictBreastUnet(){
    DLRunning = true;//Model prediction is running

    const vol = thectx.typedData //Int16Array voxel value not normalized
    console.log('volume image', vol)
    const sliceIndexMax = parseInt(thectx.slider.max) // from 0 to x, total slices are x+1
    const sliceSize = thectx.sliceSize
    
    

    //patches are cubes of the image volume creating a small cube of 64x64x16 voxels
    const xPatches = Math.floor(thectx.cols / 64 ) //number of patches in x direction
    const yPatches = Math.floor(thectx.cols / 64 ) //number of patches in x direction
    //since the volume of the patch ocupies 16 slices we have to crop some layers that will not fit
    const zPatches = Math.floor((parseInt(thectx.slider.max) + 1) / 16 ) //number of patches in z direction

    //check if this is needed. it rotates and mirrors back the image in case it was that way when loaded
    let volRaw = arrayTransformAuto(vol, thectx.rows, thectx.cols, false) //Float32Array
    
    //############################ pre-process #####################
   
    
    const allPatches = []
    //reshape into patches of 64x64x16
    for(let z=0; z<zPatches; z++){
        for(let y=0; y<yPatches; y++){
            for(let x=0; x<xPatches; x++){
                const patch = new Float32Array(64*64*16)

                for(let k=0; k<16; k++){
                    for(let j=0; j<64; j++){
                        for(let i=0; i<64; i++){
                            patch[i + (j*64) + (k*64*64)] = volRaw[ ( (16*z)+k)*sliceSize + ((64*y)+j)*thectx.cols + ((64*x)+i)]
                        }
                    }   
                }
                allPatches.push(patch)
            }
        }
    }


    //each patch can be reshaped to a tensor of 64*64*16
    try {
        tensor = tf.tensor(allPatches[23])
    }
    catch(error) {
        //this when MRI data
        const a = new Float32Array(allPatches[23])
        tensor = tf.tensor(a)
    }
    tensor = tf.reshape(tensor, [64,64,16])
    tensor = tensor.expandDims(0)
    tensor = tensor.expandDims(0)
    //now it should have a shape of [1,1,64,64,16]


    //############################ pre-process #####################
    
    console.log('predict ------')


    //runs always synchronous, seems better now
    const modelPrediction = selectedModel.predict(tensor).flatten().dataSync()
    console.log(modelPrediction)
    
    //finalizePrediction()
    
    //model prediction should be for all image not just a layer like in other models
    modelPrediction = arrayTransformAuto(modelPrediction, thectx.rows, thectx.cols, true)
    let total = modelPrediction.length
    
    let slice = thectx.slider.value
    let sliceOffset = thectx.sliceSize * slice

    for (var p=0; p<total; p++){
        if (modelPrediction[p]>0.5){
            var segValueOfVoxel = thectx.segData[p]
            if (segValueOfVoxel>0){
                var lockedStatus = thectx.labels[segValueOfVoxel].locked
                if (!lockedStatus){
                    thectx.segData[p] = thectx.labels.currentLabel
                }
            }
            else{
                thectx.segData[p] = thectx.labels.currentLabel
            }
           
        }
        else{
            //could do dontOverwrite0s here
            //dontOverwrite0s means that a 0 prediction will not overwrite earlier positive prediction  
            var segValueOfVoxel = thectx.segData[p]
            if (segValueOfVoxel>0){
                var lockedStatus = thectx.labels[segValueOfVoxel].locked
                if (!lockedStatus){
                    thectx.segData[p] = 0
                }
            }
         
        }
    }
    DLRunning = false //Model prediction over

    visualizeMaskData()
    draw(vis_canvas,posx, posy)
    drawCanvas(thectx)
}

// function showLoadSegmentationDialog(){

//     //load each mask in segList as a table row
//     let tableBody = ''
//     let first = true
//     for(const seg of segList ){
//         tableBody += ` <tr class="seg-load" data-id="${seg.id}" data-file-path="${seg.filePath}" data-file-name="${seg.fileName}">
//                             <td>${seg.studyPrettyName}</td>
//                             <td>${formatDate(seg.updatedAt)}</td>
//                             <td>${seg.uploadedBy.name}</td>
//                         </tr>` 
//     }

//     let dialogContent = `<table class="table">
//                             <thead></thead>
//                             <tbody>${tableBody}</tbody>
//                         </table>`


//     $.confirm({
//         title: 'Load Segmentation Mask',
//         columnClass: 'col-lg-6 col-md-8 col-sm-12',
//         content: dialogContent,
//         backgroundDismiss: true,
//         buttons: {
//             confirm: {
//                 text: 'Load',
//                 btnClass: 'btn btn-primary pb-1 pt-2 seg-load-button',
//                 isDisabled: true,
//                 action: function () {
//                     const segPath = this.$content.find('.seg-load.selected').data('file-path')
//                     segFileName = this.$content.find('.seg-load.selected').data('file-name')
//                     loadNiftiFile(segPath)
//                     segmentationLoaded = true;

//                     //$.alert('Segmentation loaded');
//                 }
//             },
//             cancel:{
//                 text: 'Cancel',
//                 btnClass: 'btn btn-default pb-1 pt-2',
//                 action: function(){
//                 }
//             }
//         }
//     });

// }




function getSegType(typeCode){
    return segCodes.find(t=>t.code == typeCode)
}

function getSegSubtypes(subtypeCode){
    let subtypes = []
    segCodes.forEach(type => {
        type.types.forEach(subtype => {
            if( subtype.code == subtypeCode){
                subtypes.push(subtype)
            }
        });
    });
    return subtypes
}


function getSegSubtype(typeCode, subtypeCode){
    let type = segCodes.find(t=>t.code == typeCode)
    return type.types.find(st=>st.code == subtypeCode)
}


function translateSegCode(codeType = null, codeSubtype = null, codeModifier = null){
    let translateddSeg = ['','','']

    //segCodes is an object with all codes and name passed by backend
    //in case of missing segTypes or CodeType return empty names for segType, segSubtype and segModifier
    if(!segCodes || !codeType) {
        return translateddSeg
    }

    //look for the segType
    let type = segCodes.find( s => s.code == codeType.toString())
    
    //not found
    if(!type) {
        return translateddSeg
    }
    //set type name
    translateddSeg[0] = type.name || ''
   

    //no subtype
    if(!type.types || !codeSubtype){
        return translateddSeg
    }
    //find the subtype
    let subtype = type.types.find( ss => ss.code == codeSubtype.toString())
    if( !subtype){
        return translateddSeg
    }

    translateddSeg[1] = subtype.name

    //no modifier for subtype
    if(!subtype.modifier || !codeModifier){
        return translateddSeg
    }

    //find the subtyoe
    let modifier = subtype.modifier.find( m => m.code == codeModifier.toString())
    if(modifier){
        translateddSeg[2] = modifier.name
    }

    return translateddSeg
}





function resetProgressMeter(progress = 0){
    $('.ai-progress-meter-label').html('0%');
    $('.ai-progress-meter-value').css('width', '0%');
    $('.ai-progress-meter-value').css('background-color', '#05aeec');
    $('.ai-progress-meter').hide();
}
function updateProgressMeter(progress = 0){
    const completed = `${Math.round(progress*100)}%`;
    $('.ai-progress-meter-label').html(completed);
    $('.ai-progress-meter-value').css('width', completed);
}
function showProgressMeter(){
    $('.ai-progress-meter-label').html('0%');
    $('.ai-progress-meter-value').css('background-color', '#05aeec');
    $('.ai-progress-meter-value').css('width', '0%');
    $('.ai-progress-meter').show('fast');
}
function progressMeterFinished(){
    //$('.ai-progress-meter').hide('fast');
    $('.ai-progress-meter-value').css('background-color', 'green');//#05aeec
    $('.ai-progress-meter-label').html('Loaded');
}

//load model from server
function loadModelFromServer(modelName, label){
    console.log('loading model ', modelName)
   if(!modelName) return;
    showProgressMeter()
    setTimeout( async function(){
        (window[modelName])(modelName, progressMeterFinished); //ex for ct_thorax_lungs model it runs:    ct_thorax_lungs('ct_thorax_lungs', progressMeterFinished); 
    },500);  
}

function showAndResetBasicAIPanel(){
    $('.ai-standard').hide();
    $('.ai-deep-grow').hide();
    $('.ai-basic').show();
    $('.ai-breast-unet').hide();
}
//turn on standard AI panel
function showAndResetStandardAIPanel(){
    $('.ai-standard').show();
    $('.ai-deep-grow').hide();
    $('.ai-basic').hide();
    $('.ai-breast-unet').hide();
    //reset min and max slice threshold
    $('#minSliceAiThrText').val( parseInt(thectx.slider.min || 0) );
    $('#maxSliceAiThrText').val( parseInt(thectx.slider.max || 0) );
    //now the slider
    thrSliderSlice.slider('setValue',[parseInt( $('#minSliceAiThrText').val() ),  parseInt( $('#maxSliceAiThrText').val() ) ], true, true);
}
//turn on AI deepgrow panel
function showAndResetDeepgrowAIPanel(){
    $('.ai-standard').hide();
    $('.ai-deep-grow').show();
    $('.ai-basic').hide();
    $('.ai-breast-unet').hide();
    //reset button state
    $('#toggleDeepgrow').addClass('btn-outline-info').removeClass('btn-info').text('Turn On');
}
//turn on AI deepgrow panel
function showAndResetBreastUnetPanel(){
    $('.ai-standard').hide();
    $('.ai-deep-grow').hide();
    $('.ai-basic').hide();
    $('.ai-breast-unet').show();
}

//predict slice above - same as hitting "c" key
function predictSliceAbove(){
    if (selectedModel.name!="none"){
        //predict slice below
        if (window.thectx.slider.value>0){
          window.thectx.slider.value=parseInt(window.thectx.slider.value)-1
          drawCanvas(window.thectx);
          selectedModel.neighborSlice=1
          tf.tidy(() => {predictCurrentSlice(selectedModel, windowedImageDataPredicting)});
        }
    }
}
//predict slice above - same as hitting "c" key
function predictSliceBelow(){
    if (selectedModel.name!="none"){
    //predict slice above
        if (window.thectx.slider.value<parseInt(window.thectx.slider.max)){
            window.thectx.slider.value=parseInt(window.thectx.slider.value)+1
            drawCanvas(window.thectx);
            selectedModel.neighborSlice=-1
            tf.tidy(() => {predictCurrentSlice(selectedModel, windowedImageDataPredicting)});
        }
    }
}







//model functions
//CT MRI Slice to Slice ---------
async function ct_mri_slice2slice(modelName, done){
    selectedModel = await tf.loadLayersModel(`/keras/${modelName}/model.json`, { onProgress: updateProgressMeter} )
    selectedModel.name = "CTSlToSlModel";
    selectedModel.type = "slToSl";
    showAndResetBasicAIPanel();
    done();
}

//CT Thorax ---------------------
async function ct_thorax_covid19(modelName, done){
    selectedModel = await tf.loadLayersModel(`/keras/${modelName}/model.json`, { onProgress: updateProgressMeter} )
    selectedModel.name = "ct_thorax_covid19";
    selectedModel.type = "multilabel";
    showAndResetStandardAIPanel();
    done();
}
async function ct_thorax_lungs(modelName, done){
    selectedModel = await tf.loadLayersModel(`/keras/${modelName}/model.json`, { onProgress: updateProgressMeter} )
    selectedModel.name = "ct_thorax_lungs";
    showAndResetStandardAIPanel();
    done();
}
async function ct_thorax_central_airways(modelName, done){
    selectedModel = await tf.loadLayersModel(`/keras/${modelName}/model.json`, { onProgress: updateProgressMeter} )
    selectedModel.name = "ct_thorax_central_airways";
    showAndResetStandardAIPanel();
    done();
}
//CT Abdomen ---------------------
async function ct_abdomen_liver(modelName, done){
    selectedModel = await tf.loadLayersModel(`/keras/${modelName}/model.json`, { onProgress: updateProgressMeter} )
    selectedModel.name = "standard";
    showAndResetStandardAIPanel();
    done();
}
async function ct_abdomen_liver_2_5d(modelName, done){
    selectedModel = await tf.loadLayersModel(`/keras/${modelName}/model.json`, { onProgress: updateProgressMeter} )
    selectedModel.name = "CTLiverMeanSS"; 
    showAndResetStandardAIPanel();
    done();
}
async function ct_abdomen_liver_segments_5(modelName, done){
    selectedModel = await tf.loadLayersModel(`/keras/${modelName}/model.json`, { onProgress: updateProgressMeter} )
    selectedModel.name = "ct_abdomen_liver_segments_5";
    selectedModel.type = "multilabel"
    selectedModel.ordering = [5,2,3,4,1]
    showAndResetStandardAIPanel();
    done();
}
async function ct_abdomen_liver_metastasis(modelName, done){
    selectedModel = await tf.loadLayersModel(`/keras/${modelName}/model.json`, { onProgress: updateProgressMeter} )
    selectedModel.name = "ct_abdomen_liver_metastasis";
    showAndResetStandardAIPanel();
    done();
}
async function ct_abdomen_kidney_left(modelName, done){
    selectedModel = await tf.loadLayersModel(`/keras/${modelName}/model.json`, { onProgress: updateProgressMeter} )
    selectedModel.name = "CTLiverMeanSS"; //maintaining name because more than 1 model uses this
    showAndResetStandardAIPanel();
    done();
}
async function ct_abdomen_kidney_right(modelName, done){
    selectedModel = await tf.loadLayersModel(`/keras/${modelName}/model.json`, { onProgress: updateProgressMeter} )
    selectedModel.name = "CTLiverMeanSS";//maintaining name because more than 1 model uses this
    showAndResetStandardAIPanel();
    done();
}
async function ct_pancreas_2_5d(modelName, done){
    selectedModel = await tf.loadLayersModel(`/keras/${modelName}/model.json`, { onProgress: updateProgressMeter} )
    selectedModel.name = "ct_pancreas_2_5d";
    showAndResetStandardAIPanel();
    done();
}
async function ct_abdomen_spleen_2_5d(modelName, done){
    selectedModel = await tf.loadLayersModel(`/keras/${modelName}/model.json`, { onProgress: updateProgressMeter} )
    selectedModel.name = "ct_abdomen_spleen_2_5d"; 
    showAndResetStandardAIPanel();
    done();
}
//CT Head ---------------------
async function ct_head_ventricles(modelName, done){
    selectedModel = await tf.loadLayersModel(`/keras/${modelName}/model.json`, { onProgress: updateProgressMeter} )
    selectedModel.name = "standard";
    showAndResetStandardAIPanel();
    done();
}
async function ct_head_epidural_hematoma(modelName, done){
    selectedModel = await tf.loadLayersModel(`/keras/${modelName}/model.json`, { onProgress: updateProgressMeter} )
    selectedModel.name = "ct_head_epidural_hematoma";
    showAndResetStandardAIPanel();
    done();
}

//MRI Head ---------------------
async function mri_head_t1_hippocampus(modelName, done){
    selectedModel = await tf.loadLayersModel(`/keras/${modelName}/model.json`, { onProgress: updateProgressMeter} )
    selectedModel.name = "mri_head_t1_hippocampus";
    showAndResetStandardAIPanel();
    done();
}
async function mri_head_t2_cerebellum(modelName, done){
    selectedModel = await tf.loadLayersModel(`/keras/${modelName}/model.json`, { onProgress: updateProgressMeter} )
    selectedModel.name = "standard";
    showAndResetStandardAIPanel();
    done();
}
async function mri_head_t2_flair_ms(modelName, done){
    selectedModel = await tf.loadLayersModel(`/keras/${modelName}/model.json`, { onProgress: updateProgressMeter} )
    selectedModel.name = "mri_head_t2_flair_ms";
    showAndResetStandardAIPanel();
    done();
}
async function mri_head_t2_pons(modelName, done){
    selectedModel = await tf.loadLayersModel(`/keras/${modelName}/model.json`, { onProgress: updateProgressMeter} )
    selectedModel.name = "standard";
    showAndResetStandardAIPanel();
    done();
}
//Deepgrow ---------------------
async function dg_ct_liver_kidneys_spleen(modelName, done){
    deepGrowModel = await tf.loadLayersModel(`/keras/${modelName}/model.json`, { onProgress: updateProgressMeter} )
    deepGrowModel.name = "DGStandard";
    deepGrowModel.normalize = "standard"
    deepGrowModel.status = "none";
    deepGrowPreModel = false;
    showAndResetDeepgrowAIPanel();
    done();
}

async function mri_t2_prostate(modelName, done){
    deepGrowModel = await tf.loadLayersModel(`/keras/${modelName}/model.json`, { onProgress: updateProgressMeter} )
    deepGrowModel.name = "DGStandard";
    deepGrowModel.normalize = "standard"
    deepGrowModel.status = "none";
    deepGrowPreModel = false;
    showAndResetDeepgrowAIPanel();
    done();
}


//breast U-net converted from pytorch
async function mri_breast_unet(modelName, done){
    selectedModel = await tf.loadGraphModel(`/keras/${modelName}/model.json`, { onProgress: updateProgressMeter} )
    selectedModel.name = "DGStandard";
    showAndResetBreastUnetPanel();
    done();
}

