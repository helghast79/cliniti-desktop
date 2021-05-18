
//const   initialSettings = JSON.parse(localStorage.getItem("settings"))

export const userData = {
    namespaced: true,
    state: {
        imageBrowserNodes: []
    },
    actions: {
        saveImageBrowserState({ dispatch, commit, state }, imageBrowserNodes){
            commit('setImageBrowserState', imageBrowserNodes)
        },
        
    },
    mutations: {
        setImageBrowserState(state, imageBrowserNodes){
            state.imageBrowserNodes = imageBrowserNodes
        },
        
    }
}