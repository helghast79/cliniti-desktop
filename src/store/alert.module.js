export const alert = {
    namespaced: true,
    state: {
        variant: null,
        title: null,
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
            state.variant = 'success'
            state.title = 'Success'
            state.message = message
        },
        info(state, message) {
            state.variant = 'info'
            state.title = 'Info'
            state.message = message
        },
        warning(state, message) {
            state.variant = 'warning'
            state.title = 'Warning'
            state.message = message
        },
        error(state, message) {
            state.variant = 'danger'
            state.title = 'Error'
            state.message = message
        },
        clear(state) {
            state.variant = null
            state.title = null
            state.message = null
        }
    }
}