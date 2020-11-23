<template>
    <md-snackbar :md-position="'center'" :md-duration="4000" :md-active.sync="showNotification">
        <span>{{message}}</span>
        <md-button class="md-primary" @click="closeNotification">close</md-button>
    </md-snackbar>
</template>




<script>
import * as notification from 'tauri/api/notification'

export default {
    
    computed: {
        message(){
            return this.$store.state.alert.message
        },
        showNotification: {
            get(){
                const newMsgJustArrived = this.$store.state.alert.message && this.$store.state.alert.message !== ''
                if( newMsgJustArrived) {
                    this.notify(this.$store.state.alert.message)
                }
                return newMsgJustArrived
            },
            set(val){
                //since this will only be triggered on close then it's better to reset the alert entirely
                this.$store.dispatch('alert/clear')
                return val
            }
        }  
    },
    methods: {
        closeNotification(){
            this.$store.dispatch('alert/clear')
        },
        notify(msg){
            notification.isPermissionGranted().then( granted=>{
                if(granted){
                    notification.sendNotification(msg)
                }
            })
        },
    }
};
</script>





<style scoped lang="scss">
  
</style>
