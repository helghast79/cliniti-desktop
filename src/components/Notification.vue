<template>
    <div class="alert">
    
    </div>
</template>




<script>
//import * as notification from 'tauri/api/notification'

export default {
    computed: {
        alertTitle() {
            return this.$store.state.alert.title
        },
        alertMessage() {
            return this.$store.state.alert.message
        },
        alertVariant() {
            return this.$store.state.alert.variant
        }
    },
    created () {
        this.$root.$on('bv::toast:hidden', event => {
            this.$store.dispatch('alert/clear')
        }) 
    },
    methods: {
        showAlert(title, message, variant) {

            this.$bvToast.toast(message, {
                title: title,
                variant: variant,
                toaster: 'b-toaster-top-center',
                solid: true,
                appendToast: false
            })
        }
    },
    watch: {
        alertMessage (newMessage, oldMessage) {
            
            if(newMessage !== oldMessage){
                
                this.showAlert(this.alertTitle, newMessage, this.alertVariant )
            } 
        }
    }
    // computed: {
       
    //     showNotification: {
    //         get(){
    //             const newMsgJustArrived = this.$store.state.alert.message && this.$store.state.alert.message !== ''
    //             if( newMsgJustArrived) {
    //                 this.notify(this.$store.state.alert.message)
    //             }
    //             return newMsgJustArrived
    //         },
    //         set(val){
    //             //since this will only be triggered on close then it's better to reset the alert entirely
    //             this.$store.dispatch('alert/clear')
    //             return val
    //         }
    //     }  
    // },
    // methods: {
    //     closeNotification(){
    //         this.$store.dispatch('alert/clear')
    //     },
    //     notify(msg){
    //         notification.isPermissionGranted().then( granted=>{
    //             if(granted){
    //                 notification.sendNotification(msg)
    //             }
    //         })
    //     },
    // }
};
</script>





<style scoped lang="scss">
  .alert{
      color:black;
        position:absolute;
        top:0;
        width: 100%;
        left: 0;
        margin: auto;
        padding: 10px;
  }
</style>
