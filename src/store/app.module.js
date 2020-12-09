export const app = {
    namespaced: true,
    state: {
        width: null,
        height: null
    },
    actions: {
       windowResize({ dispatch, commit }, { width, height }) {
            commit('windowResize',{ width, height })
       }
    },
    mutations: {
        windowResize(state, newSize) {
            state.width = newSize.width
            state.height = newSize.height
        }
    }
}