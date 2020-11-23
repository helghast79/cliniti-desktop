import Vue from 'vue'
import App from './App.vue'
import store from '@/store'
import router from '@/router'

//import { MdButton, MdContent, MdTabs, MdApp, MdDrawer, MdIcon, MdToolbar, MdList, MdMenu } from 'vue-material/dist/components'
import VueMaterial from 'vue-material' // all of them
import 'vue-material/dist/vue-material.min.css'
import 'vue-material/dist/theme/default.css'

//import http from 'tauri/api/http'
//Object.definePrototype(Vue.prototype, '$http', { value: http });



// Vue.use(MdApp)
// Vue.use(MdButton)
// Vue.use(MdContent)
// Vue.use(MdTabs)
// Vue.use(MdDrawer)
// Vue.use(MdIcon)
// Vue.use(MdToolbar)
// Vue.use(MdList)
// Vue.use(MdMenu)
Vue.use(VueMaterial)
Vue.material.theming.theme = 'default';

Vue.config.productionTip = false

import '@/assets/sass/styles.scss'

new Vue({
  store,
  router,
  render: h => h(App),
}).$mount('#app')





// ----vue material component list 
// MdApp
// MdAutocomplete
// MdAvatar
// MdBadge
// MdBottomBar
// MdButton
// MdCard
// MdCheckbox
// MdChips
// MdContent
// MdDatepicker
// MdDialog
// MdDivider
// MdDrawer
// MdElevation
// MdEmptyState
// MdField
// MdHighlightText
// MdIcon
// MdImage
// MdLayout
// MdList
// MdMenu
// MdProgress
// MdRadio
// MdRipple
// MdSnackbar
// MdSpeedDial
// MdSteppers
// MdSubheader
// MdSwitch
// MdTable
// MdTabs
// MdToolbar
// MdTooltip