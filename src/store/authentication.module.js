export const authentication = {
    namespaced: true,
    state: {
        profile: null
    },
    actions: {
        logout( { dispatch, commit } ) { 
            commit('logout')
        },
        loginSuccess( { dispatch, commit }, profile ) { 
            console.log('---KK -- ', profile)
            dispatch('alert/success', `Welcome ${profile.name}`, { root: true })
            commit('loginSuccess', profile)
        },
        loginFailure( { dispatch, commit }, err ) {
            dispatch('alert/error', err, { root: true }) 
            commit('loginFailure')
        },
    },
    mutations: {
        loginSuccess(state, profile) {
            state.profile = profile
        },
        loginFailure(state) {
            state.profile = null
        },
        logout(state) {
            state.profile = null
        }
    }
}