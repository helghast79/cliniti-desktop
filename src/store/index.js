import Vue from 'vue'
import Vuex from 'vuex'

import { app } from './app.module'
import { alert } from './alert.module'
import { authentication } from './authentication.module'
import { userData } from './userData.module'
//import { patients } from './patients.module'

import createPersistedState from "vuex-persistedstate";

Vue.use(Vuex)

export default new Vuex.Store({
    modules: {
        app,
        alert,
        authentication,
        userData
       // patients
    },
    plugins: [
        createPersistedState({
            paths: ['userData'],
        })
    ]
});
