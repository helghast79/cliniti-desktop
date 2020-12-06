import axios from 'axios'


export const dataService = {
  api
};





function authHeader() {
  // return authorization header with jwt token
  let user = JSON.parse( localStorage.getItem('user') );

  if( user ){
      return { 'Authorization': 'Bearer ' + user.access_token };
  }else{
      return {};
  }
}




//data api with json content type and authehader included
async function api(url){
  
  let response = await axios.get(url, {
    headers: { 'Content-Type': 'application/json', ...authHeader() }
  })

  if(response.isAxiosError) {
      console.log('axios error:');
      console.log(response);
  }

  return response.data;
}






