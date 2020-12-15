/** lazy loaded components (route level code-splitting, this generates a separate chunk
for each components and lazy loads them when route is visited) */
const   Home = () => import(/* webpackChunkName: 'home' */ '@/views/Home.vue'),
        Login = () => import(/* webpackChunkName: 'login' */ '@/views/Login.vue'),
        Register = () => import(/* webpackChunkName: 'register' */ '@/views/Register.vue'),
        Forgot = () => import(/* webpackChunkName: 'forgot' */ '@/views/Forgot.vue'),
        Viewer = () => import(/* webpackChunkName: 'viewer' */ '@/views/Viewer.vue'),
        NiftiViewer = () => import(/* webpackChunkName: 'niftiViewer' */ '@/views/NiftiViewer.vue'),
        Profile = () => import(/* webpackChunkName: 'profile' */ '@/views/Profile.vue')
        
    
const routes = [

    // {
    //     path: '/',
    //     name: 'Home',
    //     component: Home,
    //     meta: {
    //         requiresAuth: false
    //     }
    // },
    {
        path: '/',
        name: 'NiftiViewer',
        component: NiftiViewer,
        meta: {
            requiresAuth: false
        }
    },
    {
        path: "/profile",
        name: "profile",
        component: Profile
    },

    // {
    //     path: '/local',
    //     name: 'Viewer',
    //     props: true,
    //     component: Viewer,
    //     meta: {
    //         requiresAuth: false
    //     }
    // },
    // {
    //     path: '/viewer/:studyId?',
    //     name: 'Viewer',
    //     props: true,
    //     component: Viewer,
    //     meta: {
    //         requiresAuth: false
    //     }
    // },
    // {
    //     path: '/login',
    //     name: 'Login',
    //     component: Login,
    //     meta: {
    //         requiresAuth: false
    //     }
    // },
    // {
    //     path: '/register',
    //     name: 'Register',
    //     component: Register,
    //     meta: {
    //         requiresAuth: false
    //     }
    // },
    // {
    //     path: '/forgot',
    //     name: 'Forgot',
    //     component: Forgot,
    //     meta: {
    //         requiresAuth: false
    //     }
    // },
    // otherwise redirect to home
    { path: '*', redirect: '/' }
]


export default routes
