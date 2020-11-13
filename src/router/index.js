import Vue from 'vue'
import VueRouter from 'vue-router'
import routes from './routes.js'

Vue.use(VueRouter)

const router = new VueRouter({
    mode: "history",
    base: process.env.BASE_URL, //  "/"
    routes
})

// router.beforeEach((to, from, next) => {
    
//     if (to.matched.some(record => record.meta.requiresAuth)) {
//       if (localStorage.getItem("user") == null) {
//         next({
//           path: "/login"
//         });
//       } else {
//         next();
//       }
//     } else {
//       next();
//     }
// });

export default router
