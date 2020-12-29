import { userService } from '@/services'
import router from '@/router'
//import VueJwtDecode from 'vue-jwt-decode'


const   user = JSON.parse(localStorage.getItem("user")),
        initialState = user
            ? { status: { loggedIn: true }, user }
            : { status: {}, user: null }
            
export const authentication = {
    namespaced: true,
    state: initialState,
    actions: {
        login({ dispatch, commit }, { email, password }) {
            commit('loginRequest')

            userService.login(email, password)
                .then(
                    res => { 
                        if(res.err){
                            commit('loginFailure', res.err)
                            dispatch('alert/error', 'wrong username/password', { root: true })
                        
                        }else{
                            commit('loginSuccess', res)
                            dispatch('alert/success', `Welcome ${res.profile.name}`, { root: true })
                            router.push("/")
                        }
                       
                    }
                );
           
        },
        logout( { dispatch, commit } ) {
            
            userService.logout()
            commit('logout')
            dispatch('alert/warning', `User logged out`, { root: true });
            
            // //if logout happens in root 
            // if( router.history.current["path"] === '/'){
            //     router.push("/login")
            // }else{
            //     router.push("/")
            // }
           
        }
    },
    mutations: {
        loginRequest(state) {
            state.status = { loggingIn: true }
        },
        loginSuccess(state, user) {
            state.status = { loggedIn: true }
            state.user = user
        },
        loginFailure(state) {
            state.status = {}
            state.user = null
        },
        logout(state) {
            state.status = {}
            state.user = null
        }
    }
}