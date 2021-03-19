"use strict";

import dicomParser from 'dicom-parser'
import {
        dicomDictionary,
        dicomAnonymizeMap,
        dicomDefaultUids,
        insertTagsToFileBuffer,
        insertTag,
        concatBuffers,
        writeTagName,
        writeTypedNumber,
        writeVRArray,
        createTag,
        getHeaderLength,
        getValueLength,
        findOffsetForNewTag,
        getEndian,
        getValueMultiplicity,
        getDicomEntries,
        getNumberOfFrames,
        getSopClassFromParsedDicom,
        createEntries,
        removeTag,
        replaceTag
    } from '@/utils/dicom'




var fs = require('fs');





const getFile = async function (fileEntry) {
    try {
      return await new Promise((resolve, reject) => fileEntry.file(resolve, reject));
    } catch (err) {
      console.log(err);
    }
}









function findTagInDicomEntries(entries, tagGroup, tagElement){
    return entries.find( entry=> ( entry.tagGroup.toUpperCase() === tagGroup && entry.tagElement.toUpperCase() === tagElement ) );
}



function getTagValueFromEntries(entries, tagGroup, tagElement){
    let tag = findTagInDicomEntries(entries, tagGroup, tagElement),
        tagValue = '';
        
    if( typeof tag !== 'undefined'){
        tagValue = tag.tagValue;
        
    }
    return tagValue; 
}











async function getDicomP10Simplified(file){
    //check if header is consistent with dicom standard
    const isItDicom = await checkIfFileIsDicomP10(file)

    if(!isItDicom){
        //check if it's nifti format
        if( file.endsWith('.nii') || file.endsWith('.nii.gz')){
            return {file:file, filetype: 'nifti'}
        }
        return {file:file, filetype: 'other'}
    }

    try
    {
        const arrayBuffer = fs.readFileSync(file)
        //const arrayBuffer = new Uint8Array(buffer)
 
        const parseEntries = getDicomEntries(arrayBuffer);
       
        const entries = parseEntries.entries; 
        //get the transfer syntax litle endian encoding 
        const endian = getEndian(entries);

        // Parse the byte array to get a DataSet object that has the parsed contents
        //const dataset = dicomParser.parseDicom(arrayBuffer, {untilTag: 'x002000e'} );
    
        const dicom = {
            StudyInstanceUID: getTagValueFromEntries(entries, '0020', '000D'),
            SeriesInstanceUID: getTagValueFromEntries(entries, '0020', '000E'),
            SOPInstanceUID: getTagValueFromEntries(entries, '0008', '0018'),
            PatientName: getTagValueFromEntries(entries, '0010', '0010'),
            StudyDate: getTagValueFromEntries(entries, '0008', '0020'),
            SeriesDate: getTagValueFromEntries(entries, '0008', '0021'),
            Modality: getTagValueFromEntries(entries, '0008', '0060'),
            StudyDescription: getTagValueFromEntries(entries, '0008', '1030'),
            SeriesDescription: getTagValueFromEntries(entries, '0008', '103E'),
            SeriesNumber: getTagValueFromEntries(entries, '0020', '0011'),
            InstanceNumber: getTagValueFromEntries(entries, '0020', '0013'),
            BodyPartExamined: getTagValueFromEntries(entries, '0018', '0015'),
            endian,
            file: file
        }

        return {file:dicom, filetype: 'dicom'}

    }
    catch(ex)
    {
        console.log(ex)
        return {file:file, filetype: 'other'}
    }
    
}







function getDicomP10(file, validateFile){
    // (0008,0020)	DA	Study Date	
    // (0008,0021)	DA	Series Date
    // (0008,0060)	CS	Modality
    // (0008,1030)	LO	Study Description
    // (0008,103E)	LO	Series Description
    // (0010,0010)	PN	Patient's Name
    // (0020,000D)	UI	Study Instance UID	
    // (0020,000E)	UI	Series Instance UID
    try
    {
        let reader = new FileReader()

        reader.onload = function(e) {
            let arrayBuffer = new Uint8Array(reader.result)

            const parseEntries = getDicomEntries(arrayBuffer);
            const entries = parseEntries.entries; 
            //get the transfer syntax litle endian encoding 
            const endian = getEndian(entries);

            // Parse the byte array to get a DataSet object that has the parsed contents
            //const dataset = dicomParser.parseDicom(arrayBuffer, {untilTag: 'x002000e'} );
        
            const dicom = {
                ...entries,
                endian,
                file: file
            }

            validateFile(dicom, true)
           
        }

        reader.readAsArrayBuffer(file) //single file

    }
    catch(ex)
    {
        validateFile(file, false)
    }
    
}











const checkIfFileIsDicomP10 = async function(file) {

    return await new Promise((resolve, reject) => { 
        const chunkSize  = 4 //typeof opts['chunk_size'] === 'undefined' ?  64 * 1024 : parseInt(opts['chunk_size']); // bytes
        const offset     = 128

        fs.open(file, 'r', function(status, fd) {
            if (status) {
                console.log(status.message);
                resolve(false)
            }
            var buffer = Buffer.alloc(4);
            fs.read(fd, buffer, 0, chunkSize, offset, function(err, num) {
               
                const labelByte = buffer.reduce( (prev, cur) => prev + String.fromCharCode(cur),'')
                
                //dicom
                if(labelByte === 'DICM'){
                    resolve(true)
                }else{
                    resolve(false)
                }
            });
        });
    });
}
















const getAllFileEntries = async function(dataTransferItemList) {
   
    let fileEntries = [];
    // Use BFS to traverse entire directory/file structure
    let queue = [];
    // Unfortunately dataTransferItemList is not iterable i.e. no forEach
    for (let i = 0; i < dataTransferItemList.length; i++) {
      queue.push(dataTransferItemList[i].webkitGetAsEntry());
    }
    while (queue.length > 0) {
      let entry = queue.shift();
      if (entry.isFile) {
        fileEntries.push(entry);
      } else if (entry.isDirectory) {
        queue.push(...await readAllDirectoryEntries(entry.createReader()));
      }
    }
    return fileEntries;
  }








  const readAllDirectoryEntries = async function(directoryReader) {
   
    let entries = [];
    let readEntries = await readEntriesPromise(directoryReader);
    while (readEntries.length > 0) {
      entries.push(...readEntries);
      readEntries = await readEntriesPromise(directoryReader);
    }
    return entries;
  }






  const readEntriesPromise = async function(directoryReader) {
   
    try {
      return await new Promise((resolve, reject) => {
        directoryReader.readEntries(resolve, reject);
      });
    } catch (err) {
      console.log(err);
    }
  }







const dataset2Object = function(dataSet, o){
    if(typeof o === 'undefined' || typeof o.length === 'undefined' ){
        o = []
    }

    var maxLength = 128;
    var untilTag = "";
    var showPrivateElements = true;
    var showP10Header = true;
    var showEmptyValues = true;
    var showLength = true;
    var showVR = true;
    var showGroupElement = true;
    var showFragments = true;
    var showFrames = true;


    try {
        var keys = [];
        for(var propertyName in dataSet.elements) {
            keys.push(propertyName);
        }
        keys.sort();


        for(var k=0; k < keys.length; k++) {

            var propertyName = keys[k];
            var element = dataSet.elements[propertyName];

            let styles = ['normal']
            
            if( element.tag <= "x0002ffff") styles.push('header')
            if( dicomParser.isPrivateTag(element.tag)) styles.push('private')
            if( element.length <= 0 ) styles.push('empty')
           

            if(showP10Header === false && element.tag <= "x0002ffff") {
                continue;
            }
            if(showPrivateElements === false && dicomParser.isPrivateTag(element.tag)) {
                continue;
            }
            if(showEmptyValues === false && element.length <= 0) {
                continue;
            }
            

            let tag = getTag(element.tag);
            
            let row = {
                name : tag.name,
                address : tag.tag,
                vr : element.vr || (tag.vr ? tag.vr : ''),
                length : element.length || (element.hadUndefinedLength ? -1 : 0),
                offset : element.dataOffset,
                value : '',
                style : styles,
            }
            
            if (element.items) {
                row.detail = []

                element.items.forEach(function (item) {
                    let detail = []
                    dataset2Object(item.dataSet, detail)
                    row.detail = detail
                })
                
            } else if(element.fragments) {
                
                row.value = `encapsulated pixel data with ${element.basicOffsetTable.length} offsets and ${element.fragments.length} fragments`
              
            } else {

                if (element.length < maxLength) {
                    
                    if (element.vr === undefined && tag === undefined) {
                       
                        if (element.length === 2) {
                            row.value =  dataSet.uint16(propertyName)
                        }
                        else if (element.length === 4) {
                            row.value = dataSet.uint32(propertyName)
                        }
                        
                        var str = dataSet.string(propertyName)
                        var stringIsAscii = isASCII(str)

                        if (stringIsAscii) {
                            
                            if (str !== undefined) {
                                row.value += ' ' + mapUid(str)
                            }
                        }
                        else {
                            if (element.length !== 2 && element.length !== 4) {
                                row.value += " -- binary data --"
                            }
                        }
                    
                    }else {
                        
                        if (isStringVr(row.vr)) {
                            
                            var str = dataSet.string(propertyName)
                            
                            if (isASCII(str)) {
                                
                                if (str !== undefined) {
                                    row.value = str + ' ' + mapUid(str)
                                }
                            
                            }else {
                                if (element.length !== 2 && element.length !== 4) {
                                    row.value += " -- binary data --"
                                }
                            }
                        }
                        else if (row.vr === 'US') {
                            row.value = dataSet.uint16(propertyName);
                            for(var i=1; i < dataSet.elements[propertyName].length/2; i++) {
                                row.value += '\\' + dataSet.uint16(propertyName, i);
                            }
                        }
                        else if (row.vr === 'SS') {
                            row.value = dataSet.int16(propertyName);
                            for(var i=1; i < dataSet.elements[propertyName].length/2; i++) {
                                row.value += '\\' + dataSet.int16(propertyName, i);
                            }
                        }
                        else if (row.vr === 'UL') {
                            row.value = dataSet.uint32(propertyName);
                            for(var i=1; i < dataSet.elements[propertyName].length/4; i++) {
                                row.value += '\\' + dataSet.uint32(propertyName, i);
                            }
                        }
                        else if (row.vr === 'SL') {
                            row.value = dataSet.int32(propertyName);
                            for(var i=1; i < dataSet.elements[propertyName].length/4; i++) {
                                row.value += '\\' + dataSet.int32(propertyName, i);
                            }
                        }
                        else if (row.vr == 'FD') {
                            row.value = dataSet.double(propertyName);
                            for(var i=1; i < dataSet.elements[propertyName].length/8; i++) {
                                row.value += '\\' + dataSet.double(propertyName, i);
                            }
                        }
                        else if (row.vr == 'FL') {
                            row.value = dataSet.float(propertyName);
                            for(var i=1; i < dataSet.elements[propertyName].length/4; i++) {
                                row.value += '\\' + dataSet.float(propertyName, i);
                            }
                        }
                        else if (row.vr === 'OB' || row.vr === 'OW' || row.vr === 'UN' || row.vr === 'OF' || row.vr === 'UT') {
                            // If it is some other length and we have no string
                            row.value += ' -- data download link --'
                        }
                        else if(row.vr === 'AT') {
                            var group = dataSet.uint16(propertyName, 0);
                            var groupHexStr = ("0000" + group.toString(16)).substr(-4);
                            var element = dataSet.uint16(propertyName, 1);
                            var elementHexStr = ("0000" + element.toString(16)).substr(-4);
                            row.value += "x" + groupHexStr + elementHexStr;
                        }
                        else if(row.vr === 'SQ') {
                        }
                        else {
                            // If it is some other length and we have no string
                            row.value += "-- no display code for VR " + row.vr + " yet, sorry! --";
                        }
                    }

                    if (element.length === 0) {
                        row.style += " empty" //better empty
                    }
                
                } else {
                    
                    // Add text saying the data is too long to show...
                    //text += "<i>" + dataDownloadLink(element, "data");
                    row.value += 'too long to show'
                    
                }
                
            }
            
            
            o.push(row)
            
        }
    } catch (error) {
        console.log(error)
    }
    
    return o

}







const isStringVr = function(vr) {
    if (vr === 'AT'
            || vr === 'FL'
            || vr === 'FD'
            || vr === 'OB'
            || vr === 'OF'
            || vr === 'OW'
            || vr === 'SI'
            || vr === 'SQ'
            || vr === 'SS'
            || vr === 'UL'
            || vr === 'US'
    ) {
        return false;
    }
    return true;
}





const getTag = function(tag){
    var group = tag.substring(1,5);
    var element = tag.substring(5,9);
    var tagIndex = ("("+group+","+element+")").toUpperCase();
    var attr = dicomDictionary[tagIndex];
    return attr || { tag: tagIndex, name: '' };
}





// helper function to see if a string only has ascii characters in it
const isASCII = function(str) {
    return /^[\x00-\x7F]*$/.test(str);
}


const mapUid = function(str) {
    var uid = dicomDefaultUids[str];
    if(uid) {
        return ' [ ' + uid + ' ]';
    }
    return '';
}


const dataDownloadLink = function(element, text) {
    var linkText = "<a class='dataDownload' href='#' data-tag='" + element.tag + "'";
        linkText += " data-dataOffset='" + element.dataOffset + "'";
        linkText += " data-length='" + element.length + "'";
        linkText += ">" + text + "</a>";
    return linkText;
}









// This function iterates through dataSet recursively and adds new HTML strings
// to the output array passed into it
const dumpDataSet = function(dataSet, output)
{
    var maxLength = 128;
    var untilTag = "";
    var showPrivateElements = true;
    var showP10Header = true;
    var showEmptyValues = true;
    var showLength = true;
    var showVR = true;
    var showGroupElement = true;
    var showFragments = true;
    var showFrames = true;


    function getTag(tag){
        var group = tag.substring(1,5);
        var element = tag.substring(5,9);
        var tagIndex = ("("+group+","+element+")").toUpperCase();
        var attr = dicomDictionary[tagIndex];
        return attr;
    }


    try{
        var keys = [];
        for(var propertyName in dataSet.elements) {
            keys.push(propertyName);
        }
        keys.sort();


        // the dataSet.elements object contains properties for each element parsed.  The name of the property
        // is based on the elements tag and looks like 'xGGGGEEEE' where GGGG is the group number and EEEE is the
        // element number both with lowercase hexadecimal letters.  For example, the Series Description DICOM element 0008,103E would
        // be named 'x0008103e'.  Here we iterate over each property (element) so we can build a string describing its
        // contents to add to the output array
        for(var k=0; k < keys.length; k++) {
            var propertyName = keys[k];
            var element = dataSet.elements[propertyName];

            if(showP10Header === false && element.tag <= "x0002ffff") {
                continue;
            }
            if(showPrivateElements === false && dicomParser.isPrivateTag(element.tag)) {
                continue;
            }
            if(showEmptyValues === false && element.length <= 0) {
                continue;
            }
            var text = "";
            var title = "";

            var color = 'black';

            var tag = getTag(element.tag);
            // The output string begins with the element name (or tag if not in data dictionary), length and VR (if present).  VR is undefined for
            // implicit transfer syntaxes
            if (tag === undefined) {
                text += element.tag;
                text += " : ";

                var lengthText = "length=" + element.length;
                if (element.hadUndefinedLength) {
                    lengthText += " (-1)";
                }
                if(showLength === true) {
                    text += lengthText + "; ";
                }

                title += lengthText;

                var vrText = "";
                if (element.vr) {
                    vrText += "VR=" + element.vr;
                }

                if(showVR) {
                    text += vrText + "; ";
                }
                if(vrText) {
                    title += "; " + vrText;
                }

                title += "; dataOffset=" + element.dataOffset;
                // make text lighter since this is an unknown attribute
                color = '#C8C8C8';
            }
            else {
                text += tag.name;
                if(showGroupElement === true) {
                    text += "(" + element.tag + ")";
                }
                text += " : ";

                title += "(" + element.tag + ")";

                var lengthText = " length=" + element.length;
                if (element.hadUndefinedLength) {
                    lengthText += " (-1)";
                }

                if(showLength === true) {
                    text += lengthText + "; ";
                }
                title += "; " + lengthText;

                var vrText = "";
                if (element.vr) {
                    vrText += "VR=" + element.vr;
                }

                if(showVR) {
                    text += vrText + "; ";
                }
                if(vrText) {
                    title +="; " + vrText;
                }

                title += "; dataOffset=" + element.dataOffset;

            }

            // Here we check for Sequence items and iterate over them if present.  items will not be set in the
            // element object for elements that don't have SQ VR type.  Note that implicit little endian
            // sequences will are currently not parsed.
            if (element.items) {
                output.push('<li>' + text + '</li>');
                output.push('<ul>');

                // each item contains its own data set so we iterate over the items
                // and recursively call this function
                var itemNumber = 0;
                element.items.forEach(function (item) {
                    output.push('<li>Item #' + itemNumber++ + ' ' + item.tag);
                    var lengthText = " length=" + item.length;
                    if (item.hadUndefinedLength) {
                        lengthText += " (-1)";
                    }

                    if(showLength === true) {
                        text += lengthText + "; ";
                        output.push(lengthText);
                    }
                    output.push('</li>');
                    output.push('<ul>');
                    dumpDataSet(item.dataSet, output);
                    output.push('</ul>');
                });
                output.push('</ul>');
            }
            else if (element.fragments) {
                text += "encapsulated pixel data with " + element.basicOffsetTable.length + " offsets and " +
                        element.fragments.length + " fragments";
               

                output.push("<li title='" + title + "'=>" + text + '</li>');

                if(showFragments && element.encapsulatedPixelData) {
                    output.push('Fragments:<br>');
                    output.push('<ul>');
                    var itemNumber = 0;
                    element.fragments.forEach(function (fragment) {
                        var str = '<li>Fragment #' + itemNumber++ + ' dataOffset = ' + fragment.position;
                        str += '; offset = ' + fragment.offset;
                        str += '; length = ' + fragment.length ;
                       
                        str += '</li>';

                        output.push(str);
                    });
                    output.push('</ul>');
                }
                if(showFrames && element.encapsulatedPixelData) {
                    output.push('Frames:<br>');
                    output.push('<ul>');
                    var bot = element.basicOffsetTable;
                    // if empty bot and not RLE, calculate it
                    if(bot.length === 0) {
                        bot = dicomParser.createJPEGBasicOffsetTable(dataSet, element);
                    }

                    function imageFrameLink(frameIndex) {
                        var linkText = "<a class='imageFrameDownload' ";
                        linkText += "data-frameIndex='" + frameIndex + "'";
                        linkText += " href='#'> Frame #" + frameIndex + "</a>";
                        return linkText;
                    }

                    for(var frameIndex=0; frameIndex < bot.length; frameIndex++) {
                        var str = "<li>";
                        str += imageFrameLink(frameIndex, "Frame #" + frameIndex);
                        str += ' dataOffset = ' + (element.fragments[0].position + bot[frameIndex]);
                        str += '; offset = ' + (bot[frameIndex]);
                        var imageFrame = dicomParser.readEncapsulatedImageFrame(dataSet, element, frameIndex, bot);
                        str += '; length = ' + imageFrame.length ;
                       
                        str += '</li>';
                        output.push(str);
                    }
                    output.push('</ul>');
                }
            }
            else {
                // use VR to display the right value
                var vr;
                if (element.vr !== undefined) {
                    vr = element.vr;
                }
                else {
                    if (tag !== undefined) {
                        vr = tag.vr;
                    }
                }

                // if the length of the element is less than 128 we try to show it.  We put this check in
                // to avoid displaying large strings which makes it harder to use.
                if (element.length < maxLength) {
                    // Since the dataset might be encoded using implicit transfer syntax and we aren't using
                    // a data dictionary, we need some simple logic to figure out what data types these
                    // elements might be.  Since the dataset might also be explicit we could be switch on the
                    // VR and do a better job on this, perhaps we can do that in another example

                    // First we check to see if the element's length is appropriate for a UI or US VR.
                    // US is an important type because it is used for the
                    // image Rows and Columns so that is why those are assumed over other VR types.
                    if (element.vr === undefined && tag === undefined) {
                        if (element.length === 2) {
                            text += " (" + dataSet.uint16(propertyName) + ")";
                        }
                        else if (element.length === 4) {
                            text += " (" + dataSet.uint32(propertyName) + ")";
                        }


                        // Next we ask the dataset to give us the element's data in string form.  Most elements are
                        // strings but some aren't so we do a quick check to make sure it actually has all ascii
                        // characters so we know it is reasonable to display it.
                        var str = dataSet.string(propertyName);
                        var stringIsAscii = isASCII(str);

                        if (stringIsAscii) {
                            // the string will be undefined if the element is present but has no data
                            // (i.e. attribute is of type 2 or 3 ) so we only display the string if it has
                            // data.  Note that the length of the element will be 0 to indicate "no data"
                            // so we don't put anything here for the value in that case.
                            if (str !== undefined) {
                                text += '"' + str + '"' + mapUid(str);
                            }
                        }
                        else {
                            if (element.length !== 2 && element.length !== 4) {
                                color = '#C8C8C8';
                                // If it is some other length and we have no string
                                text += "<i>binary data</i>";
                            }
                        }
                    }
                    else {
                        function isStringVr(vr) {
                            if (vr === 'AT'
                                    || vr === 'FL'
                                    || vr === 'FD'
                                    || vr === 'OB'
                                    || vr === 'OF'
                                    || vr === 'OW'
                                    || vr === 'SI'
                                    || vr === 'SQ'
                                    || vr === 'SS'
                                    || vr === 'UL'
                                    || vr === 'US'
                            ) {
                                return false;
                            }
                            return true;
                        }
                        if (isStringVr(vr)) {
                            // Next we ask the dataset to give us the element's data in string form.  Most elements are
                            // strings but some aren't so we do a quick check to make sure it actually has all ascii
                            // characters so we know it is reasonable to display it.
                            var str = dataSet.string(propertyName);
                            var stringIsAscii = isASCII(str);

                            if (stringIsAscii) {
                                // the string will be undefined if the element is present but has no data
                                // (i.e. attribute is of type 2 or 3 ) so we only display the string if it has
                                // data.  Note that the length of the element will be 0 to indicate "no data"
                                // so we don't put anything here for the value in that case.
                                if (str !== undefined) {
                                    text += '"' + str + '"' + mapUid(str);
                                }
                            }
                            else {
                                if (element.length !== 2 && element.length !== 4) {
                                    color = '#C8C8C8';
                                    // If it is some other length and we have no string
                                    text += "<i>binary data</i>";
                                }
                            }
                        }
                        else if (vr === 'US') {
                            text += dataSet.uint16(propertyName);
                            for(var i=1; i < dataSet.elements[propertyName].length/2; i++) {
                                text += '\\' + dataSet.uint16(propertyName, i);
                            }
                        }
                        else if (vr === 'SS') {
                            text += dataSet.int16(propertyName);
                            for(var i=1; i < dataSet.elements[propertyName].length/2; i++) {
                                text += '\\' + dataSet.int16(propertyName, i);
                            }
                        }
                        else if (vr === 'UL') {
                            text += dataSet.uint32(propertyName);
                            for(var i=1; i < dataSet.elements[propertyName].length/4; i++) {
                                text += '\\' + dataSet.uint32(propertyName, i);
                            }
                        }
                        else if (vr === 'SL') {
                            text += dataSet.int32(propertyName);
                            for(var i=1; i < dataSet.elements[propertyName].length/4; i++) {
                                text += '\\' + dataSet.int32(propertyName, i);
                            }
                        }
                        else if (vr == 'FD') {
                            text += dataSet.double(propertyName);
                            for(var i=1; i < dataSet.elements[propertyName].length/8; i++) {
                                text += '\\' + dataSet.double(propertyName, i);
                            }
                        }
                        else if (vr == 'FL') {
                            text += dataSet.float(propertyName);
                            for(var i=1; i < dataSet.elements[propertyName].length/4; i++) {
                                text += '\\' + dataSet.float(propertyName, i);
                            }
                        }
                        else if (vr === 'OB' || vr === 'OW' || vr === 'UN' || vr === 'OF' || vr === 'UT') {
                            color = '#C8C8C8';
                            // If it is some other length and we have no string
                            if(element.length === 2) {
                                text += "<i>" + dataDownloadLink(element, "binary data") + " of length " + element.length + " as uint16: " +dataSet.uint16(propertyName);
                            } else if(element.length === 4) {
                                text += "<i>" + dataDownloadLink(element, "binary data") + " of length " + element.length + " as uint32: " +dataSet.uint32(propertyName);
                            } else {
                                text += "<i>" + dataDownloadLink(element, "binary data") + " of length " + element.length + " and VR " + vr + "</i>";
                            }
                        }
                        else if(vr === 'AT') {
                            var group = dataSet.uint16(propertyName, 0);
                            var groupHexStr = ("0000" + group.toString(16)).substr(-4);
                            var element = dataSet.uint16(propertyName, 1);
                            var elementHexStr = ("0000" + element.toString(16)).substr(-4);
                            text += "x" + groupHexStr + elementHexStr;
                        }
                        else if(vr === 'SQ') {
                        }
                        else {
                            // If it is some other length and we have no string
                            text += "<i>no display code for VR " + vr + " yet, sorry!</i>";
                        }
                    }

                    if (element.length === 0) {
                        color = '#C8C8C8';
                    }
                }
                else {
                    color = '#C8C8C8';

                    // Add text saying the data is too long to show...
                    text += "<i>" + dataDownloadLink(element, "data");
                    text += " of length " + element.length + " for VR " + vr + " too long to show</i>";
                    
                }
                // finally we add the string to our output array surrounded by li elements so it shows up in the
                // DOM as a list
                output.push('<li style="color:' + color + ';" title="' + title + '">' + text + '</li>');

            }
        }
    } catch(err) {
        var ex = {
            exception: err,
            output: output
        }
        throw ex;
    }
}













  export default {
    getFile,
    getDicomP10,
    getDicomP10Simplified,
    getAllFileEntries,
    dumpDataSet,
    dataset2Object
};