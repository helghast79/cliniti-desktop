# clinity-desktop

## Project setup
```
npm install
```

### Compiles and hot-reloads for development
```
npm run serve
```

### Compiles and minifies for production
```
npm run build
```

### Lints and fixes files
```
npm run lint
```

### Customize configuration
See [Configuration Reference](https://cli.vuejs.org/config/).
 

### Miguel
removed 'unsafe-eval' 'unsafe-inline' from tauri.conf.json -> "security" -> "csp" because of cors problem when connecting to server