import Vue from 'vue'
import Vuex from 'vuex'

import { app } from './app.module'
import { alert } from './alert.module'
import { authentication } from './authentication.module'
//import { patients } from './patients.module'

Vue.use(Vuex)

export default new Vuex.Store({
    modules: {
        app,
        alert,
        authentication,
       // patients
    }
});
