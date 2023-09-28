/** lazy loaded components (route level code-splitting, this generates a separate chunk
for each components and lazy loads them when route is visited) */
// const   Home = () => import(/* webpackChunkName: 'home' */ '@/views/Home.vue'),
        // Settings = () => import(/* webpackChunkName: 'settings' */ '@/views/Settings.vue'),
        //Login = () => import(/* webpackChunkName: 'login' */ '@/views/Login.vue'),
        //Register = () => import(/* webpackChunkName: 'register' */ '@/views/Register.vue'),
        //Forgot = () => import(/* webpackChunkName: 'forgot' */ '@/views/Forgot.vue'),
        //Viewer = () => import(/* webpackChunkName: 'viewer' */ '@/views/Viewer.vue'),
    const    NiftiViewer = () => import(/* webpackChunkName: 'niftiViewer' */ '@/views/NiftiViewer.vue')
        // DicomViewer = () => import(/* webpackChunkName: 'dicomViewer' */ '@/views/DicomViewer.vue')
        
    
const routes = [
    {
        path: '/',
        name: 'NiftiViewer',
        component: NiftiViewer,
        meta: {
            requiresAuth: false
        }
    },
    // {
    //     path: '/settings',
    //     name: 'Settings',
    //     component: Settings,
    //     meta: {
    //         requiresAuth: false
    //     }
    // },
    // {
    //     path: '/nifti-viewer',
    //     name: 'NiftiViewer',
    //     props: (route) => {
    //         console.log({
    //             ...route.params
    //         })
    //         return ({
    //         ...route.params
    //     })
    // },
    //     component: NiftiViewer,
    //     meta: {
    //         requiresAuth: false
    //     }
    // },
    // {
    //     path: '/dicom-viewer',
    //     name: 'DicomViewer',
    //     component: DicomViewer,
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
   
    // otherwise redirect to home
    { path: '*', redirect: '/' }
]


export default routes
