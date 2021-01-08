export const app = {
    namespaced: true,
    state: {
        imageLoaded: false,
        rightPanelOpened: false,
        rightPanelTab: 'seg', //default
        width: null,
        height: null
    },
    actions: {
        
        imageLoaded({ dispatch, commit }, loaded) {
            commit('imageLoaded',loaded)
        },
        toggleSegmentationPanel({ dispatch, commit, state }){
            if(state.rightPanelTab === 'seg'){
                commit('setRightPanelOpened', !state.rightPanelOpened)
            }else{
                commit('setRightPanelOpened', true)
                commit('setRightPanelTab', 'seg')
            }
        },
        toggleAiPanel({ dispatch, commit, state }){
            if(state.rightPanelTab === 'ai'){
                commit('setRightPanelOpened', !state.rightPanelOpened)
            }else{
                commit('setRightPanelOpened', true)
                commit('setRightPanelTab', 'ai')
            }
        },
        windowResize({ dispatch, commit }, { width, height }) {
                commit('windowResize',{ width, height })
        }
    },
    mutations: {
        imageLoaded(state, loaded){
            state.imageLoaded = loaded
        },
        setRightPanelOpened(state, opened){
            state.rightPanelOpened = opened
        },
        setRightPanelTab(state, tabName){
            state.rightPanelTab = tabName
        },
        windowResize(state, newSize) {
            state.width = newSize.width
            state.height = newSize.height
        }
    }
}