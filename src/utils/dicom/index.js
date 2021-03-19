"use strict";




const   dicomParser = require('dicom-parser'),
        dicomDictionary = require('./dicomTagDictionary').default,
        dicomAnonymizeMap = require('./dicomAnonymizeMap').default,
        dicomDefaultUids = require('./dicomDefaultUids').default,
        dicomMandatoryTags = require('./dicomMandatoryTags').default,
        patientNames = require('./patientNames').default
        
        
//dicomEntry model
// DicomEntry {
//     id: number;
//     offset: number;
//     byteLength: number;
//     tagGroup: string;
//     tagElement: string;
//     tagName: string;
//     tagValue: string;
//     tagVR: string;
//     tagVM: string;
//     colour: string;
//     sequence: DicomEntry[];
// }




//allow creation of enums 
const Enum = function (constantsList) {
    for (var i in constantsList) {
        this[constantsList[i]] = i;
    }
}



const NUMBERS = new Enum(['FD', 'FL', 'UL', 'US', 'SL', 'SS']);
const VR_with_12_bytes_header = new Enum([ 'VR', 'OB', 'OD', 'OF', 'OL', 'OW', 'SQ', 'UC', 'UR', 'UT', 'UN' ]);
const groupLen = 2;
const elementLen = 2;
const vrLen = 2;
const lengthLen = 2;
const longHeaderLengthLen = 4;
const headerLen = 8;
const longHeaderLen = 12;
const vrOffset = 4;
const lengthOffset = 6;
const longHeaderLengthOffset = 8;
const itemLengthOffset = 4;
const SOP_CLASS_TAG = '00080016';







const insertTagsToFileBuffer = function (fileBuffer = null, tags = []) {
    //no changes (or nothing to add to)
    if(!fileBuffer || !tags.length) return fileBuffer;

    //uses dicom parser to convert to dicom entries object
    let dicomEntries = getDicomEntries(fileBuffer);

    let littleEndian = getEndian(dicomEntries.entries);

    tags.forEach( tag => {
        let newTagName = writeTagName(tag.tagGroup, tag.tagElement, littleEndian);
        let newTag = createTag(newTagName, tag, littleEndian);
        let offset = findOffsetForNewTag(dicomEntries.entries, tag);
        fileBuffer = insertTag(fileBuffer, newTag, offset);
    })

    //convert back to a file buffer
    return Buffer.from(fileBuffer);

}








const insertTag = function (buffer, tag, offset) {
    console.log(buffer, tag, offset);
    let buffer1 = buffer.slice(0, offset);
    let buffer2 = buffer.slice(offset, );
    let buffer3 = concatBuffers(buffer1, tag);
    return concatBuffers(buffer3, buffer2);
}






const concatBuffers = function (bufffer1, buffer2) {
    let concatedBuffer = new Uint8Array(bufffer1.length + buffer2.length);
    concatedBuffer.set(bufffer1);
    concatedBuffer.set(buffer2, bufffer1.length);
    return concatedBuffer;
}





const writeTagName = function (tagGroup, tagElement, littleEndian) {
    
    let group = writeTypedNumber(parseInt(tagGroup, 16), 'uint16', groupLen, littleEndian);
    let element = writeTypedNumber(parseInt(tagElement, 16), 'uint16', elementLen, littleEndian);
    let tagName = new Uint8Array(groupLen + elementLen);
    tagName.set(group);
    tagName.set(element, groupLen);
    return tagName;
}



const writeTypedNumber = function (num, type, arrayLength, littleEndian) {
    let arrbuff = new ArrayBuffer(arrayLength);
    let view = new DataView(arrbuff);
    switch (type) {
        case 'uint16':
            view.setUint16(0, num, littleEndian);
            break;
        case 'uint32':
            view.setUint16(0, num, littleEndian);
            break;
        case 'int8':
            view.setInt8(0, num);
            break;
        case 'int16':
            view.setInt16(0, num, littleEndian);
            break;
        case 'int32':
            view.setInt32(0, num, littleEndian);
            break;
        case 'float':
            view.setFloat32(0, num, littleEndian);
            break;
        case 'double':
            view.setFloat64(0, num, littleEndian);
            break;
        default:
            break;
    }
    return new Uint8Array(arrbuff);
}








const writeVRArray = function (vr) {
    let vrArray = new Uint8Array(vrLen);
    for (var i = 0; i < 2; i++) {
        vrArray[i] = vr.charCodeAt(i);
    }
    return vrArray;
}






const createTag = function (tagName, tag, littleEndian) {
    let valueOffset = getHeaderLength(tag);
    let valueLength = getValueLength(tag);
    let tagVR = writeVRArray(tag.tagVR);
    let tagLength = valueOffset === longHeaderLen ?
        writeTypedNumber(valueLength, 'uint32', longHeaderLengthLen, littleEndian) :
        writeTypedNumber(valueLength, 'uint16', lengthLen, littleEndian);
        
    let newTag = new Uint8Array(valueLength + valueOffset);
    newTag.set(tagName);
    newTag.set(tagVR, vrOffset);
    newTag.set(tagLength, lengthOffset);
    
    switch (tag.tagVR) {
        case 'FD':
            newTag.set(
                writeTypedNumber(parseInt(tag.tagValue, 10), 'double', valueLength, littleEndian),
                valueOffset);
            break;
        case 'FL':
            newTag.set(
                writeTypedNumber(parseInt(tag.tagValue, 10), 'float', valueLength, littleEndian),
                valueOffset);
            break;
        case 'UL':
            newTag.set(
                writeTypedNumber(parseInt(tag.tagValue, 10), 'uint32', valueLength, littleEndian),
                valueOffset);
            break;
        case 'US':
            newTag.set(
                writeTypedNumber(parseInt(tag.tagValue, 10), 'uint16', valueLength, littleEndian),
                valueOffset);
            break;
        case 'SL':
            newTag.set(
                writeTypedNumber(parseInt(tag.tagValue, 10), 'int32', valueLength, littleEndian),
                valueOffset);
            break;
        case 'SS':
            newTag.set(
                writeTypedNumber(parseInt(tag.tagValue, 10), 'int16', valueLength, littleEndian),
                valueOffset);
            break;
        case 'AT':
            let atGroup = parseInt(tag.tagValue.slice(0, 4), 16);
            let atElement = parseInt(tag.tagValue.slice(4, ), 16);
            newTag.set(writeTypedNumber(atGroup, 'uint16', valueLength / 2, littleEndian), valueOffset);
            newTag.set(writeTypedNumber(atElement, 'uint16', valueLength / 2, littleEndian), valueOffset + 2);
            break;
        default:
            for (var i = 0; i < tag.tagValue.length; i++) {
                newTag[i + 8] = tag.tagValue.charCodeAt(i);
            }
            break;
    }
    
    return newTag;
}








const getHeaderLength = function (tag) {
    return tag.tagVR in VR_with_12_bytes_header ? longHeaderLen : headerLen;
}





const getValueLength = function (tag) {
    if (tag.tagVR in NUMBERS) {
        let value = parseInt(tag.tagValue, 10);
        let byteLength = 1;
        /* tslint:disable */
        while ((value >>= 8) > 0) {
            /* tslint:enable */
            byteLength++;
        }
        switch (tag.tagVR[1]) {
            case 'S':
                byteLength += (2 - byteLength % 2);
                break;
            case 'L':
                byteLength += (4 - byteLength % 4);
                break;
            case 'D':
                byteLength += (8 - byteLength % 8);
                break;
            default:
                break;
        }
        return byteLength;
    } else if (tag.tagVR === 'AT') {
        return 4;
    } else {
        return tag.tagValue.length;
    }
}






const findOffsetForNewTag = function (entries, newTag) {
   
    let newTagAttribute = newTag.tagGroup.concat(newTag.tagElement);
    entries.sort(
        function (element1, element2) {
            return element1.offset - element2.offset;
        });
    for (var i = 0; i < entries.length; i++) {
        let tagAttribute = entries[i].tagGroup.concat(entries[i].tagElement);
        if (tagAttribute > newTagAttribute || tagAttribute === newTagAttribute) {
            return entries[i].offset;
        }
    }
    return entries[i - 1].offset + entries[i - 1].byteLength;
}




const getEndian = function (entries) {
    let littleEndian = true;
    entries.forEach(element => {
        if (element.tagGroup === '0002' &&
            element.tagElement === '0010' &&
            element.tagValue === '1.2.840.10008.1.2.2') {
            littleEndian = false;
        }
    });
    return littleEndian;
}








const getValueMultiplicity = function (value) {
    return value === undefined ? 0 : (value.toString().match(/\\/g) || []).length + 1;
}










const getDicomEntries = function (bytes) {
    let data = {
        entries: []
    };
    let dataset;
    try {
        dataset = dicomParser.parseDicom(bytes);
       
        let freshData = createEntries(dataset);
        data.entries = data.entries.concat(freshData.entries);

    } catch (err) {
        var message = err;
        if (err.exception) {
            message = err.exception;
        }
        throw err;
    }
    return data;
}










const getNumberOfFrames = function (bytes) {
    if (data.length === 0) {
        return 0;
    }
    let dataset;
    dataset = dicomParser.parseDicom(bytes);
    let numFrames = dataset.intString('x00280008');
    // if number of frame tag is undefined, try to display frame 1
    return numFrames === undefined ? 1 : numFrames;
}







const getSopClassFromParsedDicom = function (parsedDicom) {
    let entries = parsedDicom.entries.filter((entry) => {
        return (entry.tagGroup + entry.tagElement) === SOP_CLASS_TAG;
    });

    if (entries && entries.length > 0) {
        return entries[0].tagValue;
    } else {
        return undefined;
    }
}





const createEntries = function (dataset) {
    let data = {
        entries: []
    };
    let index = 0;
    for (var tag in dataset.elements) {
        if (!tag) {
            continue;
        }
        index++;
        const tagElement = dataset.elements[tag];
        const firstHalf = tag.slice(1, 5);
        const latterHalf = tag.slice(5, 9);

        let value;
        let tempSequence = [];
        if (tagElement.vr === 'AE' || tagElement.vr === 'CS' ||
            tagElement.vr === 'SH' || tagElement.vr === 'LO') {
            value = dataset.string(tag, undefined);
        } else if (tagElement.vr === 'UT' || tagElement.vr === 'ST' ||
            tagElement.vr === 'LT') {
            value = dataset.text(tag, undefined);
        } else if (tagElement.vr === 'FD') {
            value = dataset.double(tag, undefined);
        } else if (tagElement.vr === 'FL') {
            value = dataset.float(tag, undefined);
        } else if (tagElement.vr === 'UL') {
            value = dataset.uint32(tag, undefined);
        } else if (tagElement.vr === 'US') {
            value = dataset.uint16(tag, undefined);
        } else if (tagElement.vr === 'SS') {
            value = dataset.int16(tag, undefined);
        } else if (tagElement.vr === 'AT') {
            value = dataset.attributeTag(tag);
            value = '(' + value.slice(1, 5) + ', ' + value.slice(5, 9) + ')';
        } else if (tagElement.vr === 'SQ') {
            for (var i = 0; i < tagElement.items.length; i++) {
                tempSequence = tempSequence.concat( createEntries(
                    tagElement.items[i].dataSet).entries);
            }

        } else if (tagElement.vr === 'SL') {
            value = dataset.int32(tag, undefined);
        } else {
            value = dataset.string(tag, undefined);
        }
        const VM = getValueMultiplicity(value);

        const fullTag = `(${firstHalf},${latterHalf})`.toUpperCase();

        let matchedTag = dicomDictionary[fullTag] || null
        //tag can be in a wildcard position like (20xx,0010) so a 2000,0010 is not found but is referenced with wild card
        if(!matchedTag){
            for( let key in dicomDictionary){
                if(key.indexOf('x') >= 0 ){
                  
                    let pattern = key.replace(/x/g,'[0-9A-Fa-f]{1}')
                    pattern = pattern.replace('(','\(')
                    pattern = pattern.replace(')','\)')
                    const reg = new RegExp(pattern)
                    if( reg.test(fullTag) ){
                        matchedTag = dicomDictionary[key]
                        break;
                    }
                }
            }
        }
        //still not found, return default for unknown tags ?? vr and vm ?? what to use??
        if(!matchedTag){
            matchedTag = {tag: fullTag, name: 'Unknown', keyword: "Unknown", vr: "", vm: "1"}
        }

        let name = matchedTag.name;
       

        const VR = tagElement.vr || matchedTag.vr;
        const headerLength = VR in VR_with_12_bytes_header ? longHeaderLen : headerLen;
        const offset = tagElement.dataOffset - headerLength;
        const byteLength = tagElement.length + headerLength;

        let id = tempSequence.length === 0 ? index : index - tempSequence.length;
        let entry = {
            id: id,
            offset: offset,
            byteLength: byteLength,
            tagGroup: firstHalf,
            tagElement: latterHalf,
            // need to get second item, because of dicom dictionary structure
            tagName: name || 'Unknown name',
            tagValue: value,
            tagVR: VR || 'Unknown VR',
            tagVM: VM.toString(),
            colour: '#000000',
            sequence: tempSequence
        };

        data.entries.push(entry);

    }
    return data;
}












const removeTag = function(buffer, tag) {
   
    let buffer1 = buffer.slice(0, tag.offset);
    let buffer2 = buffer.slice(tag.offset + tag.byteLength, );

    return concatBuffers(buffer1, buffer2);
}






const replaceTag = function(buffer, tag, newTag) {
    let beginning = buffer.slice(0, tag.offset);
    let end = buffer.slice(tag.offset + tag.byteLength);
    let updatedBuffer = new Uint8Array(beginning.length + newTag.length + end.length);
    updatedBuffer.set(beginning);
    updatedBuffer.set(newTag, beginning.length);
    updatedBuffer.set(end, beginning.length + newTag.length);
    return updatedBuffer;
}





const findTagInEntries = function(tagGroup, tagElement, entries){
    let tag = null
    if(!entries || !entries.length || !tagGroup || !tagElement) return tag
    
    entries.some(entry=>{
        if( entry.tagGroup === tagGroup && entry.tagElement === tagElement){
            tag = entry
            return true 
        }
    })
    return tag
}




const generateDicomHeaderArrayBuffer = function(replacedUids, intanceIdRoot, dicomImplementationClassUID, dicomImplementationVersionName, entries, endian){
    //this will be the output from this function with the arraybuffer of the dicom header (without the first 128 + 4 bytes)
    let headerBuffer = []
    
    //for the header (tagGroup: 0002) we need: 
        //th_01 = "FileMetaInformationGroupLength" : 0002,0000 -> correct length of remaining meta tags
        //th_02 = "MediaStorageSOPClassUID" : 0002,0002 -> copy
        //th_03 = "MediaStorageSOPInstanceUID" : 0002,0003 ->replace
        //th_10 = "TransferSyntaxUID" : 0002,0010 -> copy
        //th_12 = "ImplementationClassUID" 0002,0012 -> use ours
        //th_13 = "ImplementationVersionName" : 0002,0013 -> use ours

    //get the instance number, if exists will replace last for digits of instance UID
    let instanceNumber = findTagInEntries('0020', '0013', entries)
    if(instanceNumber){
        instanceNumber = pad(instanceNumber.tagValue)
    }
    
    let sOPClassUID = findTagInEntries('0002', '0002', entries) || findTagInEntries('0008', '0016', entries)  // sop class present in 2 tags
    if( sOPClassUID ){
        sOPClassUID = sOPClassUID.tagValue
    } 

    let oldSOPInstanceUID = findTagInEntries('0002', '0003', entries) || findTagInEntries('0008', '0018', entries)
    const newSOPInstanceUID = `${intanceIdRoot}.${ instanceNumber || rand(4) }`
    
    if(oldSOPInstanceUID) {
        oldSOPInstanceUID = oldSOPInstanceUID.tagValue
        replacedUids[oldSOPInstanceUID] = newSOPInstanceUID
    }
    
    let transferSyntax = findTagInEntries('0002', '0010', entries) || '1.2.840.10008.1.​2' //default transfer syntax for dicoms
    if( transferSyntax ){
        transferSyntax = transferSyntax.tagValue
        
    }else{
        transferSyntax = '1.2.840.10008.1.​2'
    }

    const th_02 = createTag( writeTagName( '0002', '0002', endian), { tagVR: 'UI', tagValue: makeLenEven(sOPClassUID, 'UI')}, endian )
    const th_03 = createTag( writeTagName( '0002', '0003', endian), { tagVR: 'UI', tagValue: makeLenEven(newSOPInstanceUID, 'UI')}, endian )
    const th_10 = createTag( writeTagName( '0002', '0010', endian), { tagVR: 'UI', tagValue: makeLenEven(transferSyntax, 'UI')}, endian )
    const th_12 = createTag( writeTagName( '0002', '0012', endian), { tagVR: 'UI', tagValue: makeLenEven(dicomImplementationClassUID, 'UI')}, endian )
    const th_13 = createTag( writeTagName( '0002', '0013', endian), { tagVR: 'SH', tagValue: makeLenEven(dicomImplementationVersionName, 'SH')}, endian )

    const headerLen = th_02.byteLength + th_03.byteLength + th_10.byteLength + th_12.byteLength + th_13.byteLength
    
    const th_01 = createTag( writeTagName( '0002', '0000', endian), { tagVR: 'UL', tagValue: headerLen}, endian )
    
    //put each header tag buffer in the array of buffers to concat in the end
    headerBuffer.push(th_01, th_02, th_03, th_10, th_12, th_13)
    
    return headerBuffer
}






const rand = function(digits=1){
    let random
    if(digits<2){
      return `${+ Math.random().toString(9).substr(2, 1) + 1}` //1-9
    }
    
    const first = + Math.random().toString(9).substr(2, 1) + 1
    const rest = Math.random().toString(10).substr(2, +digits-1)
    
    return `${first}${rest}`
}




const pad = function(n, width='4', z='0') {
    n = n + '';
    return n.length >= width ? n : new Array(width - n.length + 1).join(z) + n;
}






const makeLenEven = function(val, vr){
    //check if it's even
    if(val.length % 2 == 0 ){
        return val
    }

    if(vr === 'UI' || vr === 'OB'){
        //padd with trailing null character
        val = `${val}\0`
    }else if(vr==='AE' || vr==='CS' || vr==='DS' || vr==='DT' || vr==='IS' || vr==='LO' || vr==='LT' || vr==='PN' || vr==='SH' || vr==='ST' || vr==='TM' || vr==='UT'){
        //padd with trailing space character
        val = `${val} `
    }
    //others have diferent requirements and should not be padded
    
    return val
}


const isPrivateTag = function(tagGroup) {
    const lastGroupDigit = parseInt(tagGroup[3], 10);
    const groupIsOdd = lastGroupDigit % 2 === 1;
    return groupIsOdd;
}




module.exports = {
    dicomDictionary: dicomDictionary,
    dicomAnonymizeMap: dicomAnonymizeMap,
    dicomDefaultUids: dicomDefaultUids,
    dicomMandatoryTags: dicomMandatoryTags,
    patientNames: patientNames,
    insertTagsToFileBuffer: insertTagsToFileBuffer,
    insertTag: insertTag,
    concatBuffers: concatBuffers,
    writeTagName: writeTagName,
    writeTypedNumber: writeTypedNumber,
    writeVRArray: writeVRArray,
    createTag: createTag,
    getHeaderLength: getHeaderLength,
    getValueLength: getValueLength,
    findOffsetForNewTag: findOffsetForNewTag,
	getEndian: getEndian,
    getValueMultiplicity: getValueMultiplicity,
    getDicomEntries: getDicomEntries,
    getNumberOfFrames: getNumberOfFrames,
    getSopClassFromParsedDicom: getSopClassFromParsedDicom,
    createEntries: createEntries,
    removeTag: removeTag,
    replaceTag: replaceTag,
    findTagInEntries: findTagInEntries,
    generateDicomHeaderArrayBuffer: generateDicomHeaderArrayBuffer,
    rand: rand,
    pad: pad,
    makeLenEven: makeLenEven,
    isPrivateTag: isPrivateTag
};
