// vue.config.js
module.exports = {
  pluginOptions: {
    electronBuilder: {
      // List native deps here if they don't work
      externals: ['keytar','os','fs']
    }
  },

    chainWebpack: (config) => {
        console.log('*********************** webpack **********************')
        
        // config.plugin("copy").tap(([options]) => {
        //   options[0].ignore.push("ohif/**");
        //   return [options];
        // });
        config.module
        .rule('js')
        .test(/\.jsx?$/)
            .exclude
              .add(function() {
                return [
                    'node_modules/os'
                ]
            })
            .end()
            


        config.module
        .rule('node')
        .test(/\.node$/)
        .use('node-loader')
        .loader('node-loader')
        .end()
       
      },
}