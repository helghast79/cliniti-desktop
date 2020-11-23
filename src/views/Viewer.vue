<template>
   <div class="page-container">
   

    <CornerstoneCanvas></CornerstoneCanvas>

  </div>
</template>









<script>

    import CornerstoneCanvas from '@/components/CornerstoneCanvas.vue'

    export default {
        name: 'Viewer',
        components: {
            CornerstoneCanvas
        },
        // data () {
        //     return {
               
        //     }
        // }
    }

</script>




<style scoped>
table {
  width: 100%;
  text-align: left;
  border-spacing: 0;
  border: 1px solid #ddd;
  border-collapse: collapse;
}
thead {
  border-color: inherit;
  vertical-align: middle;
}
tr {
  vertical-align: inherit;
  border-color: inherit;
}
th, td {
  padding: 8px;
  line-height: 1.42857143;
}
th {
  vertical-align: bottom;
  border-bottom-width: 2px;
}
td {
  vertical-align: top;
  border: 1px solid #ddd;
}
.table > thead:first-child > tr:first-child > th {
    border-top: 0;
}
</style>