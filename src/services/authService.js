
//const request = require('request')
const axios = require('axios')
const url = require('url')
const envVariables = require('../../env')
const keytar = __non_webpack_require__('keytar')
const os = __non_webpack_require__('os') //require here but don't pack it in bundle

const { apiIdentifier, auth0Domain, clientId } = envVariables

const redirectUri = `file:///callback`

const keytarService = 'clinity-app'
const keytarOfflineService = 'clinity-desktop'

const keytarAccount = os.userInfo().username

const jwt = require('jwt-simple');
const jwtSecret = 'clinity-desktop'


//let accessToken = null
let profile = null
let refreshToken = null



//import store from '../store'



// function getAccessToken () {
//   return accessToken
// }


// {
//   account: 'helghast',
//   password: 'Xr4nCa8pFh3uWbfR2Su7lNLFyAlDmT-E_j6GC9ByFee2v'
// }

async function offlineLogin () {

  const encodedProfile = await keytar.getPassword(keytarService, keytarAccount)
  console.log('encoded is ', encodedProfile)
  let profile = null

  if( encodedProfile){
    console.log('got encoded profile ok ')
    profile = jwt.decode(encodedProfile, jwtSecret) 
    console.log(profile)
    const timeStampNow = Math.floor((+(new Date())/1000))
    if( profile.exp < timeStampNow){
      console.log('logging out inside offlineLogin function')
      await logout() //userProfile is set null in logout
      console.log('logging out inside offlineLogin done', )
    }
  }
  console.log(global.userProfile)
  global.userProfile.set(profile)
}



async function getProfile () {

  const encodedProfile = await keytar.getPassword(keytarService, keytarAccount)
  
  if( encodedProfile){
    console.log('got encoded profile ok ', jwt.decode(encodedProfile, jwtSecret))
    return jwt.decode(encodedProfile, jwtSecret) 
  }

  return encodedProfile //null
}






function getAuthenticationURL () {
  return (
    'https://' +
    auth0Domain +
    '/authorize?' +
    'audience=' +
    apiIdentifier +
    '&' +
    'scope=openid profile offline_access&' +
    'response_type=code&' +
    'client_id=' +
    clientId +
    '&' +
    'redirect_uri=' +
    redirectUri
  )
}



function regenerateToken(refreshToken){

  return new Promise(async (resolve, reject) => {
    axios.post(`https://${auth0Domain}/oauth/token`, {
      client_id: clientId,
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
      //audience: `https://${process.env.CLIENT_DOMAIN}/api/v2/`
    })
    .then( res => {
      console.log('----...---')
      console.log(res.data)
      //accessToken = res.data.access_token
      profile = jwt.decode(res.data.id_token, null, true, null)
      console.log(profile)
      //profile.refreshToken = 
      //global.accessToken = accessToken
      global.userProfile.set(profile)

      resolve()
    })
    .catch(err => {
      logout()
      return reject(new Error(err))
    });

  })

}




function refreshTokens () {

  return new Promise(async (resolve, reject) => {
    const refreshToken = await keytar.getPassword(keytarService, keytarAccount)
  
    if (!refreshToken) return reject(new Error('no refresh token available'))

    // const refreshOptions = {
    //   method: 'POST',
    //   url: `https://${auth0Domain}/oauth/token`,
    //   headers: { 'content-type': 'application/json' },
    //   body: {
    //     grant_type: 'refresh_token',
    //     client_id: clientId,
    //     refresh_token: refreshToken
    //   },
    //   json: true
    // }

    // request(refreshOptions, function (error, response, body) {
    //   if (error) {
    //     logout()
    //     return reject(new Error(error))
    //   }

    //   accessToken = body.access_token
    //   profile = jwtDecode(body.id_token)

    //   global.accessToken = accessToken

    //   resolve()
    // })

    //???  headers: { 'content-type': 'application/json' },
    axios.post(`https://${auth0Domain}/oauth/token`, {
      client_id: clientId,
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
      //audience: `https://${process.env.CLIENT_DOMAIN}/api/v2/`
    })
    .then( res => {
      //accessToken = res.data.access_token
      profile = jwt.decode(res.data.id_token, null, true, null)
  
      //global.accessToken = accessToken
      global.userProfile.set(profile)

      resolve()
    })
    .catch(err => {
      logout()
      return reject(new Error(err))
    });

  })
}








function loadTokens (callbackURL) {

  return new Promise((resolve, reject) => {
    const urlParts = url.parse(callbackURL, true)
    const query = urlParts.query
 
    const exchangeOptions = {
      grant_type: 'authorization_code',
      client_id: clientId,
      code: query.code,
      redirect_uri: redirectUri
    }
    
    // const options = {
    //   method: 'POST',
    //   url: `https://${auth0Domain}/oauth/token`,
    //   headers: {
    //     'content-type': 'application/json'
    //   },
    //   body: JSON.stringify(exchangeOptions)
    // }

    // request(options, (error, resp, body) => {
    //   if (error) {
    //     logout()
    //     return reject(error)
    //   }

    //   const responseBody = JSON.parse(body)
    //   accessToken = responseBody.access_token
    //   global.accessToken = accessToken
    //   profile = jwtDecode(responseBody.id_token)
    //   refreshToken = responseBody.refresh_token

    //   keytar.setPassword(keytarService, keytarAccount, refreshToken)

    //   resolve()
    // })


    axios.post(`https://${auth0Domain}/oauth/token`, exchangeOptions)
    .then(async res => {
     
      const responseBody = res.data
     
      //accessToken = responseBody.access_token
      //global.accessToken = accessToken
      
      //
      profile = jwt.decode(responseBody.id_token, null, true, null)
      refreshToken = responseBody.refresh_token

      profile.refreshToken = refreshToken
      global.userProfile.set(profile)
      const jwtPayload = jwt.encode(profile, jwtSecret);
      console.log('got new refresh token ', profile.refreshToken)
      await keytar.setPassword(keytarService, keytarAccount, jwtPayload)

      resolve('ok')
    })
    .catch(err => {
      logout()
      return reject(err)
    });


  })
}






async function logout () {
  console.log('logging out')
  const deleted = await keytar.deletePassword(keytarService, keytarAccount)
  console.log('deleted: ', deleted)
  const p = await keytar.getPassword(keytarService, keytarAccount)
  console.log('prof that it is logged out', p)
  if(deleted){
    //accessToken = null
    profile = null
    refreshToken = null
    //store.dispatch('authentication/logout')
    global.userProfile.set(null)
    //console.log(global.userProfile)
  }
 return deleted
}





function getLogOutUrl() {
  return `https://${auth0Domain}/v2/logout`;
}



export const authService = {
  //getAccessToken,
  getAuthenticationURL,
  getProfile,
  regenerateToken,
  loadTokens,
  logout,
  refreshTokens,
  offlineLogin,
  getLogOutUrl
}