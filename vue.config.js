// vue.config.js
module.exports = {
    chainWebpack: (config) => {
        console.log('*********************** webpack **********************')
        
        config.plugin("copy").tap(([options]) => {
          options[0].ignore.push("ohif/**");
          return [options];
        });
      },
}