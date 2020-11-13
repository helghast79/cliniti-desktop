import axios from 'axios'


export const dataService = {
  getPatients,
  getPatient,
  //savePatients,
  savePatient,
  deletePatient,
  createNewPatient
};





function authHeader() {
  // return authorization header with jwt token
  let user = JSON.parse( localStorage.getItem('user') );

  if( user ){
      return { 'Authorization': 'Bearer ' + user.token };
  }else{
      return {};
  }
}




//data api with json content type and authehader included
function api(){
    return axios.create({
        baseURL: cfg.dataApi.baseURL,
        headers: { 'Content-Type': 'application/json', ...authHeader() }
    })
}




async function getPatients(page){

 let response = await api().get(`patients/${page}`).catch(err=>err);
    
  if(response.isAxiosError) {
      console.log('axios error:');
      console.log(response);
  }

  return response.data;
}





async function getPatient(id){

  let response = await api().get(`patient/${id}`).catch(err=>err);
     
   if(response.isAxiosError) {
       console.log('axios error:');
       console.log(response);
   }

   return response.data;
}








// async function savePatients(data){

//   let response = await api().post(`patients/save/`,{data}).catch(err=>err);
    
//   if(response.isAxiosError) {
//       console.log('axios error:');
//       console.log(response);
//   }

//   return response.data;
// }





//save 1 patient data
async function savePatient(patientId, data){

  let response = await api().post(`patients/save/${patientId}`,{data}).catch(err=>err);
    
  if(response.isAxiosError) {
      console.log('axios error:');
      console.log(response);
      return {err: response};
  }

  return response.data;
}





async function deletePatient(patientId){

  let response = await api().post(`patients/delete/${patientId}`).catch(err=>err);
    
  if(response.isAxiosError) {
      console.log('axios error:');
      console.log(response);
  }

  return response.data;
}





async function createNewPatient(patientId){

  let response = await api().get(`patients/create`).catch(err=>err);
    
  if(response.isAxiosError) {
      console.log('axios error:');
      console.log(response);
      return {err: response};
  }

  return response.data;
}


