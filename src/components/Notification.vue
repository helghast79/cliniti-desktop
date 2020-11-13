<template>
    <md-snackbar :md-position="'center'" :md-duration="4000" :md-active.sync="showNotification">
        <span>{{message}}</span>
        <md-button class="md-primary" @click="closeNotification">close</md-button>
    </md-snackbar>
</template>




<script>

export default {
    
    computed: {
        message(){
            return this.$store.state.alert.message
        },
        showNotification: {
            get(){
                return (this.$store.state.alert.message && this.$store.state.alert.message !== '')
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
        }
    }
};
</script>





<style scoped lang="scss">
  
</style>
