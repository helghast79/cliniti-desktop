//const vtkFullScreenRenderWindow = vtk.Rendering.Misc.vtkFullScreenRenderWindow;
const vtkOpenGLRenderWindow = vtk.Rendering.OpenGL.vtkRenderWindow;
const vtkRenderWindow = vtk.Rendering.Core.vtkRenderWindow;
const vtkRenderWindowInteractor = vtk.Rendering.Core.vtkRenderWindowInteractor;
const vtkRenderer = vtk.Rendering.Core.vtkRenderer;
const vtkInteractorStyleTrackballCamera = vtk.Interaction.Style.vtkInteractorStyleTrackballCamera;


const vtkActor = vtk.Rendering.Core.vtkActor;
//const vtkPDBReader = vtk.IO.Misc.vtkPDBReader;
//const vtkSphereMapper = vtk.Rendering.Core.vtkSphereMapper;
//const vtkStickMapper = vtk.Rendering.Core.vtkStickMapper;
const vtkMapper = vtk.Rendering.Core.vtkMapper;
//const vtkMoleculeToRepresentation = vtk.Filters.General.vtkMoleculeToRepresentation;
const vtkImageMarchingCubes = vtk.Filters.General.vtkImageMarchingCubes;

//const vtkSampleFunction = vtk.Imaging.Hybrid.vtkSampleFunction;
//const vtkSphere = vtk.Common.DataModel.vtkSphere;

//const vtkImageMapper = vtk.Rendering.Core.vtkImageMapper;
//const vtkImageSlice = vtk.Rendering.Core.vtkImageSlice;

//const vtkITKImageReader = vtk.IO.Misc.vtkITKImageReader;
//vtkITKImageReader.setReadImageArrayBufferFromITK( itk.readImageArrayBuffer);

const vtkDataArray = vtk.Common.Core.vtkDataArray;
const vtkImageData = vtk.Common.DataModel.vtkImageData;
//const vtkHttpDataSetReader = vtk.IO.Core.vtkHttpDataSetReader

const vtkWindowedSincPolyDataFilter = vtk.Filters.General.vtkWindowedSincPolyDataFilter;
const vtkSTLWriter = vtk.IO.Geometry.vtkSTLWriter;

//const vtkOutlineFilter = vtk.Filters.General.vtkOutlineFilter;






$(function() {

    //make label click toggle checkbox in labelsmapToConvert modal
    $('#labelmapsToConvert').on('click', '.labelmaps-to-convert-labels', function(){
        const $checkbox = $(this).parent().find('[name="labelmapsToConvert"]');
        $checkbox.prop("checked", !$checkbox.prop("checked"));
    })


    $('#wrapper').on('click', '.close_vtk', function(){
       
        $('.vtk-view').remove();
    })

   
    $('#preview-wrapper').on('click', '.close_vtk', function(){
       
        $('.vtk-view').remove();
    })

})//document ready








//render the mesh in the preview window
function showPreview(){
    showInProgress();
    setTimeout(function(){
        const binarySegData = getInputLabelMaps();
        const segPolyDataSmooth = convertLabelMapsToMesh(binarySegData, false);
        renderMeshInContainer(segPolyDataSmooth, 'preview-wrapper');
        hideInProgress()
    },100)
}




//render the mesh in the canvas main window
function renderMesh(){
    showInProgress();
    setTimeout(function(){
        const binarySegData = getInputLabelMaps();
        const segPolyDataSmooth = convertLabelMapsToMesh(binarySegData, true);
        renderMeshInContainer(segPolyDataSmooth, 'wrapper');
        hideInProgress()
        $('#convertToMeshModal').modal('hide');
    },100)
}




//download .Stl file
function startConversionToStl(){
    showInProgress();
    setTimeout(function(){
        const binarySegData = getInputLabelMaps();
        const segPolyDataSmooth = convertLabelMapsToMesh(binarySegData, true);
        generateAndDownloadFile(segPolyDataSmooth);
        hideInProgress()
        $('#convertToMeshModal').modal('hide');
    },100)
}







function showInProgress(progress = 0, callback){
    $('.seg-to-mesh-progress').addClass('show')
}

function hideInProgress(){
    $('.seg-to-mesh-progress').removeClass('show')
}






function showModalConvertToMesh(){

    //clear labelmapsToConvert 
    $('#labelmapsToConvert').empty();
    //add 1 item per labelmaps
    $.each( $('#seg-layers-div .seg-layers'), (i,seg) => {
        const index = $(seg).data('seg-number'),
            labelType = $(seg).find(`.segmentation-labels #type${index}-text`).html(),
            labelSubtype = $(seg).find(`.segmentation-labels #subtype${index}-text`).html(),
            labelModifier = $(seg).find(`.segmentation-labels #modifier${index}-text`).html();
        
        const labelText = `${index} ${labelType ? "- " + labelType : ''} ${labelSubtype ? "- " + labelSubtype : ''} ${labelModifier ? "- " + labelModifier : ''}`;

        $('#labelmapsToConvert').append( `<div class="form-check">
            <input class="form-check-input" name="labelmapsToConvert" type="checkbox" value="${index}">
            <label class="form-check-label labelmaps-to-convert-labels">${labelText}</label>
        </div>`);
    })
    //select first labelmap by default
    $($('[name="labelmapsToConvert"]')[0]).prop('checked',true)
    //show modal
    $('#convertToMeshModal').modal('show')
}





/*
const itkImage = {};
//expects sourcePaths to be filled in imageLoad.js -> loadNiftiFile()
function getItkImage(){
 
    var xhr = new XMLHttpRequest();
    //sourcePaths[0] is original nifti file, sourcePaths[i] where {i>0} are segmentations
    
    xhr.open('get', sourcePaths[0], true);
    xhr.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");
    xhr.responseType = 'json'; //the routes in sourcePaths return json obj from med-img-reader module (this has all image and meta data from the nifti)

    xhr.onload = function(e) {
        itkImage = xhr.response;

        continueConversion()
    };

    xhr.send();
}
*/








function getInputLabelMaps(){
    //get array of 
    const selectedLabelmaps = $('[name="labelmapsToConvert"]:checked'); //if more than 1 selected, the result will be a merged labelmap

    //no segmentation selected
    if( !selectedLabelmaps.length ){
        console.log('no labelmaps selected');
        //$('#convertToMeshModal').modal('hide');
        return null;
    }

    let lblmaps = [];
    selectedLabelmaps.map( index => { lblmaps.push( $(selectedLabelmaps[index]).val()) }); // [1,2,...] only selected in modal (0 is never in lblmaps array)
    lblmaps = lblmaps.map(p=>parseInt(p)); //force integer value ib++on the array

    //converge all selected labelmaps
    return thectx.segData.map( p =>( lblmaps.includes(p) ? 1 : 0 ) ); //[0, 0, 1, 1 , ... ]
}









function convertLabelMapsToMesh(binarySegData, filtering = false){
    const scalarArray = vtkDataArray.newInstance({
        name: "Scalars",
        numberOfComponents: 1,
        values: binarySegData
    });
   
    //voxel dimensions
    const pixDims = thectx.niftiHeader.pixDims; //ex. [1, 0.4296875, 0.4296875, 1, 0, 0, 0, 0] (i= 1,2,3 => vx,vy,vz)
    //image dimensions
    const dims = thectx.niftiHeader.dims; //ex: [3, 560, 560, 17, 1, 1, 1, 1] (i= 1,2,3 => 3d Volume widths along x,y,z axis)

    const imageData = vtkImageData.newInstance();
    //imageData.setOrigin([thectx.niftiHeader.qoffset_x,thectx.niftiHeader.qoffset_y,thectx.niftiHeader.qoffset_z])//itkImage.origin);
    imageData.setSpacing(pixDims[1],  pixDims[2],  pixDims[3]);
    //imageData.setDirection(itkImage.direction.data);
    //set image bounds
    imageData.setExtent( 0, dims[1]-1, 0, dims[2]-1, 0,  dims[3]-1);
    //set input data
    imageData.getPointData().setScalars(scalarArray);

    
    const marchingCubes = vtkImageMarchingCubes.newInstance({ //contourValue: 0.9 });
        contourValue: 0.5, //because binary data is [0,1] -> 0.5 sets in middle separating the 2
        computeNormals: true,
        mergePoints: false,
    });

    marchingCubes.setInputData(imageData);
    marchingCubes.update();
    const segPolyData = marchingCubes.getOutputData();




    if( filtering ){
        const smoothingFactor = 0.25;
        const smoothFilter = vtkWindowedSincPolyDataFilter.newInstance();
        smoothFilter.setNumberOfIterations(20);
        // Passband formula maps:
        // 0.0  -> 1.0   (almost no smoothing)
        // 0.25 -> 0.1   (average smoothing)
        // 0.5  -> 0.01  (more smoothing)
        // 1.0  -> 0.001 (very strong smoothing)
        const passBand = 10.0 ** (-4.0 * smoothingFactor);
        const featureAngle = 60.0;
        smoothFilter.setPassBand(passBand);
        smoothFilter.setFeatureAngle(featureAngle);
        smoothFilter.setBoundarySmoothing(0);
        smoothFilter.setFeatureEdgeSmoothing(0);
        smoothFilter.setNonManifoldSmoothing(1);
        smoothFilter.setNormalizeCoordinates(1);
        smoothFilter.setInputData(segPolyData);
        smoothFilter.update();
        return smoothFilter.getOutputData();
    }else{
        return segPolyData;
    }
    
    
}








function generateAndDownloadFile(fileData){

    var saveData = (function () {
        var a = document.createElement("a");
        document.body.appendChild(a);
        a.style = "display: none";
        return function (fileContents, fileName) {

            var blob = new Blob([fileContents]);
            var url = window.URL.createObjectURL(blob);

            a.href = url;
            a.download = fileName;
            a.click();
            window.URL.revokeObjectURL(url);
        };
    }());


    const writer = vtkSTLWriter.newInstance();
    writer.setInputData(fileData);
    const fileContents = writer.getOutputData();


    saveData(fileContents, 'mesh.stl');
}









function renderMeshInContainer(inputData, containerId){
    
    const renderOptions = { background: [1, 1, 1] };
    
    // if( containerId !== 'wrapper'){
    //     renderOptions.background = [1, 1, 1]  //white
    // }

    const renderWindow = vtkRenderWindow.newInstance();
    const renderer = vtkRenderer.newInstance(renderOptions);
    renderWindow.addRenderer(renderer);


    const mapper = vtkMapper.newInstance();
    mapper.setInputData(inputData);

    const actor = vtkActor.newInstance();
    actor.getProperty().setEdgeVisibility(true);
    //actor.getProperty().setColor(200, 180, 200);
    actor.getProperty().setInterpolationToFlat(true);
    //actor.getProperty().set( { lineWidth: 5 });

    actor.setMapper(mapper);
    window.actor = actor;

    renderer.addActor(actor);
    renderer.resetCamera();
    window.renderer = renderer;

    const openglRenderWindow = vtkOpenGLRenderWindow.newInstance();
    renderWindow.addView(openglRenderWindow);

    //remove existing render containers from previous renders
    $('.vtk-view').remove()

    let width, height;
    if( containerId === 'wrapper'){
        const bounds = $('#bg_canvas')[0].getBoundingClientRect();
        width = bounds.width - 2; //adjustments
        height = bounds.height - 2; //adjustments
    }else{
        const bounds = $(`#${containerId}`)[0].getBoundingClientRect();
        width = bounds.width - 2;
        height = bounds.height - 1;
    }
    
    const container = $(`<div class="vtk-view">
        <div class="close close_vtk" aria-label="Close">
            <span aria-hidden="true">×</span>
        </div>
    </div>`)

    $(`#${containerId}`).append(container)
    
    container.css('width',`${width}px`);
    container.css('height',`${height}px`);

    openglRenderWindow.setContainer(container[0]);
    openglRenderWindow.setSize(width, height);

    const interactor = vtkRenderWindowInteractor.newInstance();
    interactor.setView(openglRenderWindow);
    interactor.initialize();
    interactor.bindEvents(container[0]);

    interactor.setInteractorStyle(vtkInteractorStyleTrackballCamera.newInstance());
}







