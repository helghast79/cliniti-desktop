
const   initialSettings = JSON.parse(localStorage.getItem("settings"))

export const app = {
    namespaced: true,
    state: {
        settings: initialSettings || {},
        imageLoaded: false,
        rightPanelOpened: false,
        rightPanelTab: 'seg', //default
        width: null,
        height: null
    },
    actions: {
        saveSettings({ commit }, settings){
            commit('saveSettings',settings)
        },
        resetSettings({commit }){
            commit('resetSettings')
        },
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
        saveSettings(state, settings){
            state.settings = settings
            localStorage.setItem('settings', JSON.stringify(settings))
        },
        resetSettings(state){
            state.settings = {}
            localStorage.removeItem('settings')
        },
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