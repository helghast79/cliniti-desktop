<template>
    <div>
        <b-col class="left-toolbar-col">

            <div id="toolbar-left" class="d-flex flex-column toolbar-panel" :class="minimize">
                
            

            </div>

        </b-col>
    </div>
</template>






<script>

 

export default {
  name:'NiViewerLeftToolbar',
  data(){
    return {
        minimize: ''
    }
  }
}
</script>









<style lang="scss">
    .left-toolbar-col{
        width:300px;
        max-width:300px;
    }
   .left-toolbar-col.minimize{
       max-width: 0px;
       width: 0px;
   }
    #toolbar-left{
        position: absolute;
        padding: 0px;
        top:0;
        left:0;
        bottom: 0px;
        height:calc(100vh - 55px);
        z-index: 100;
        background: black;
        overflow: hidden;
        color: rgb(155, 207, 249);
        font-family: Roboto,OpenSans,HelveticaNeue-Light,Helvetica Neue Light,Helvetica Neue,Helvetica,Arial,Lucida Grande,sans-serif;
        //transition: width .3s ease;
        width:100%; 
    }
    
</style>
