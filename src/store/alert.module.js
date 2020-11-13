export const alert = {
    namespaced: true,
    state: {
        message: null
    },
    actions: {
        success({ commit }, message) {
            commit('success', message)
        },
        info({ commit }, message) {
            commit('info', message);
        },
        warning({ commit }, message) {
            commit('warning', message)
        },
        error({ commit }, message) {
            commit('error', message)
        },
        clear({ commit }) {
            commit('clear')
        }
    },
    mutations: {
        success(state, message) {
            state.message = message
        },
        info(state, message) {
            state.message = message
        },
        warning(state, message) {
            state.message = message
        },
        error(state, message) {
            state.message = message
        },
        clear(state) {
            state.message = null
        }
    }
}