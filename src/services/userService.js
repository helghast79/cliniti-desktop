import axios from 'axios'

const apiBaseUrl = 'http://localhost:8001/api/'


export const userService = {
    login,
    logout,
    register,
    forgot,
    resetPassword,
    getAll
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




function api(){
    return axios.create({
        baseURL: apiBaseUrl,
        headers: {
            'Content-Type': 'application/json',
            'Accept': '*/*',
        }
    })
}






// function login(email, password) {
//     const requestOptions = {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ email, password })
//     };

//     return fetch(`${cfg.userServiceApi.baseUrl}/login`, requestOptions)
//         .then(handleResponse)
//         .then(user => {
//             // login successful if there's a jwt token in the response
//             if (user.token) {
//                 // store user details and jwt token in local storage to keep user logged in between page refreshes
//                 localStorage.setItem('user', JSON.stringify(user));
//             }

//             return user;
//         });
// }



async function login(email, password){
    
   
    let response = await api().post(`login`, {email, password})
  
    if(response.isAxiosError ) {
       return response
    }
    let user = response.data
    if (user && user.profile) {
        // store user 
        //details and jwt token in local storage to keep user logged in between page refreshes
        localStorage.setItem('user', JSON.stringify(user))
    }

    return user
}





async function register(form){
    
    let response = await api().post(`register`, form)
   
    if(response.isAxiosError ) {
        return response
    }
    let user = response.data
    if (user.token) {
        // store user details and jwt token in local storage to keep user logged in between page refreshes
        localStorage.setItem('user', JSON.stringify(user))
    }

    return user
}







async function forgot(email){
    
    let response = await api().post(`forgot`, {email})
   
    if(response.isAxiosError ) {
        return response
    }

    return response;
    //let user = response.data
    // if (user.token) {
    //     // store user details and jwt token in local storage to keep user logged in between page refreshes
    //     localStorage.setItem('user', JSON.stringify(user))
    // }

    // return user
}



function logout() {
    // remove user from local storage to log user out
    localStorage.removeItem('user');
}







//when user follows the link send by email, then submits new password with the token from the url
async function resetPassword(newPass, token) {
    let response = await api().post(`reset/${token}`, {password: newPass})
   
    if(response.isAxiosError ) {
        return response
    }
    
    return response;
}



function getAll() {
    
    const requestOptions = {
        method: 'GET',
        headers: authHeader()
    };

    return fetch(`${apiBaseUrl}users/get-all`, requestOptions).then(handleResponse);
}






function handleResponse(response) {
    return response.text().then(text => {

        const data = text && JSON.parse(text);
        if (!response.ok) {
            if (response.status === 401) {
                // auto logout if 401 response returned from api
                logout();
                location.reload(true);
            }

            const error = (data && data.message) || response.statusText;
            return Promise.reject(error);
        }

        return data;
    });
}