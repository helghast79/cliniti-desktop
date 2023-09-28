import Vue from 'vue'
import App from './App.vue'
import store from '@/store'
import router from '@/router'

import { ipcRenderer } from 'electron';

//import { MdButton, MdContent, MdTabs, MdApp, MdDrawer, MdIcon, MdToolbar, MdList, MdMenu } from 'vue-material/dist/components'
//import VueMaterial from 'vue-material' // all of them
//import 'vue-material/dist/vue-material.min.css'
//import 'vue-material/dist/theme/default.css'

// Import the Auth0 configuration
//import { domain, clientId } from "../auth_config.json";

// Import the plugin here
//import { Auth0Plugin } from "./auth";

// Install the authentication plugin here
// Vue.use(Auth0Plugin, {
//   domain,
//   clientId,
//   onRedirectCallback: appState => {
//     router.push(
//       appState && appState.targetUrl
//         ? appState.targetUrl
//         : window.location.pathname
//     );
//   }
// });


//import VueResize from 'vue-resize'

import { BootstrapVue, IconsPlugin } from 'bootstrap-vue'
import bFormSlider from 'vue-bootstrap-slider';

//import VueTabulator from 'vue-tabulator'
import VueConfirmDialog from 'vue-confirm-dialog'

//font awesome
import { library, dom } from '@fortawesome/fontawesome-svg-core'
import {  faSave, faTrash, faEdit, faSearch, faXRay, faServer, faCogs,
          faBrain, faCrosshairs, faToggleOn, faToggleOff, faRedo, faUndo, faCaretSquareLeft,
          faCaretSquareRight, faPlus, faEye, faEyeSlash, faEraser, faLayerGroup, faCog,
          faChevronRight, faChevronLeft, faToolbox, faQuestion, faArrowUp, faArrowDown, faArrowLeft, faArrowRight,
          faGripHorizontal, faGripVertical, faPowerOff, faCircleNotch, faFileImport, faFolder, faFolderOpen,
          faCaretRight, faCaretDown, faTable, faImage, faFile, faCircle, faCode,
          faAngleDown, faAngleRight, faIdCard, faIndent
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'

import PortalVue from 'portal-vue' //test if this is required for toasts


library.add(  faSave, faTrash, faEdit, faSearch, faXRay, faServer, faCogs,
              faBrain, faCrosshairs, faToggleOn, faToggleOff, faRedo, faUndo, faCaretSquareLeft,
              faCaretSquareRight, faPlus, faEye, faEyeSlash, faEraser, faLayerGroup, faCog,
              faChevronRight, faChevronLeft, faToolbox, faQuestion, faArrowUp, faArrowDown, faArrowLeft, faArrowRight,
              faGripHorizontal, faGripVertical, faPowerOff, faCircleNotch, faFileImport, faFolder, faFolderOpen,
              faCaretRight, faCaretDown, faTable, faImage, faFile, faCircle, faCode,
              faAngleDown, faAngleRight, faIdCard, faIndent
)
Vue.component('font-awesome-icon', FontAwesomeIcon)
dom.watch()


//Vue.use(VueMaterial)
//Vue.material.theming.theme = 'default';

Vue.config.productionTip = false


// register BootstrapVue
Vue.use(BootstrapVue)
// register the BootstrapVue icon components plugin
Vue.use(IconsPlugin)
//possibly required for toasts
Vue.use(PortalVue)
//bootstrap slider
Vue.use(bFormSlider)

//Vue.use(VueResize)

//Vue.use(VueTabulator);

//vue confirm
Vue.use(VueConfirmDialog)
Vue.component('vue-confirm-dialog', VueConfirmDialog.default)


//comunicate between components (should we use vuex instead?)
// export const messageBus = new Vue({
// });

// ipcRenderer.on('file', (event, fn, stat) => {
//   messageBus.$emit('file', fn, stat);
// });
// ipcRenderer.on('directory', (event, fn, stat) => {
//   messageBus.$emit('directory', fn, stat);
// });


import 'vue-resize/dist/vue-resize.css'
import 'bootstrap-slider/dist/css/bootstrap-slider.css'
import '@/assets/sass/styles.scss'

import 'bootstrap/dist/css/bootstrap.css'
import 'bootstrap-vue/dist/bootstrap-vue.css'


window.Vue = new Vue({
  store,
  router,
  render: h => h(App),
}).$mount('#app')
