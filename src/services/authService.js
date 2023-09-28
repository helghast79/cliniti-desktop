
//const request = require('request')
// const axios = require('axios')
// const url = require('url')
// const envVariables = require('../../env')
// const keytar = __non_webpack_require__('keytar')
// const os = __non_webpack_require__('os') //require here but don't pack it in bundle

// const { apiIdentifier, auth0Domain, clientId } = envVariables

// const redirectUri = `file:///callback`

// const keytarService = 'clinity-app'
// const keytarOfflineService = 'clinity-desktop'

// const keytarAccount = os.userInfo().username

// const jwt = require('jwt-simple');
// const jwtSecret = 'clinity-desktop'



// // {
// //   account: 'helghast',
// //   password: 'Xr4nCa8pFh3uWbfR2Su7lNLFyAlDmT-E_j6GC9ByFee2v'
// // }





// async function offlineLogin () {

//   const encodedProfile = await keytar.getPassword(keytarService, keytarAccount)
 
//   if( !encodedProfile){
//     return null
//   }

//   const profile = jwt.decode(encodedProfile, jwtSecret)

//   const timeStampNow = Math.floor((+(new Date())/1000))
  
//   if( profile.exp < timeStampNow){
    
//     //use refreshToken to renew authentication
//     let resolved = await refreshTokens(profile.refreshToken)
    
//     if(resolved !== 'ok'){
//       await logout() 
//     }
//     //userProfile global is set in logout or refreshTokens functions
//     return  
//   }
  
//   global.userProfile.set(profile)
// }









// function getAuthenticationURL () {
//   return (
//     'https://' +
//     auth0Domain +
//     '/authorize?' +
//     'audience=' +
//     apiIdentifier +
//     '&' +
//     'scope=openid profile offline_access&' +
//     'response_type=code&' +
//     'client_id=' +
//     clientId +
//     '&' +
//     'redirect_uri=' +
//     redirectUri
//   )
// }









// function refreshTokens (refreshToken) {

//   return new Promise(async (resolve, reject) => {
    
//     if (!refreshToken) return reject(new Error('no refresh token available'))

//     axios.post(`https://${auth0Domain}/oauth/token`, {
//       client_id: clientId,
//       refresh_token: refreshToken,
//       grant_type: 'refresh_token',
//       //audience: `https://${process.env.CLIENT_DOMAIN}/api/v2/`
//     })
//     .then( async res => {
      
//       let profile = jwt.decode(res.data.id_token, null, true, null)
      
//       profile.refreshToken = refreshToken
//       global.userProfile.set(profile)
      
//       const jwtPayload = jwt.encode(profile, jwtSecret);
     
//       await keytar.setPassword(keytarService, keytarAccount, jwtPayload)

//       resolve('ok')
//     })
//     .catch(err => {
     
//       return reject(new Error(err))
//     });

//   })
// }









// function loadTokens (callbackURL) {

//   return new Promise((resolve, reject) => {
//     const urlParts = url.parse(callbackURL, true)
//     const query = urlParts.query
 
//     const exchangeOptions = {
//       grant_type: 'authorization_code',
//       client_id: clientId,
//       code: query.code,
//       redirect_uri: redirectUri
//     }

//     axios.post(`https://${auth0Domain}/oauth/token`, exchangeOptions)
//     .then(async res => {
     
//       const responseBody = res.data
     
//       let profile = jwt.decode(responseBody.id_token, null, true, null)
//       const refreshToken = responseBody.refresh_token

//       profile.refreshToken = refreshToken
//       global.userProfile.set(profile)
//       const jwtPayload = jwt.encode(profile, jwtSecret);
      
//       await keytar.setPassword(keytarService, keytarAccount, jwtPayload)

//       resolve('ok')
//     })
//     .catch(err => {
//       logout()
//       return reject(err)
//     });


//   })
// }











// async function logout () {
//   const deleted = await keytar.deletePassword(keytarService, keytarAccount)
  
//   if(deleted){
//     global.userProfile.set(null)
//   }
 
//   return deleted
// }









// function getLogOutUrl() {
//   return `https://${auth0Domain}/v2/logout`;
// }







// export const authService = {
//   getAuthenticationURL,
//   loadTokens,
//   logout,
//   refreshTokens,
//   offlineLogin,
//   getLogOutUrl
// }