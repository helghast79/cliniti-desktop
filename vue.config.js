// // vue.config.js
//const webpack = require('webpack')



module.exports = {
  // devServer: {
  //     disableHostCheck: true,
  //     port: 8080,
  //     public: '0.0.0.0:8080'
  // },
  publicPath: process.env.NODE_ENV === 'production' ? './' : '/',
  // publicPath: "/",
  // configureWebpack: {
  //     plugins: [
  //           new webpack.IgnorePlugin({
  //             resourceRegExp: /^\.\/locale$/,
  //             contextRegExp: /^os/
  //           })
  //         ]
  // },
  pluginOptions: {
    electronBuilder: {
      // List native deps here if they don't work
      externals: ['keytar', 'os'],
      nodeIntegration: true, //to allow fs and other node_modules
      builderOptions: {
        productName: 'Clinity',
        extraResources: [
          {
            from: "./extraResources/",
            to: "extraResources",
            filter: [
              "**/*"
            ]
          }
        ]
      },
    },
    webpackBundleAnalyzer: {
      openAnalyzer: false
    }
  },

    chainWebpack: (config) => {
        console.log('*********************** webpack **********************')
       // console.log(config)
        
        //node: { fs: 'empty' } // or
        //config.node.fs = 'empty'
        
        // config.plugin("copy").tap(([options]) => {
        //   options[0].ignore.push("ohif/**");
        //   return [options];
        // });
        
        config.module
        .rule('node')
        .test(/\.node$/)
        .use('node-loader')
        .loader('node-loader')
        .end()
       
      },
}