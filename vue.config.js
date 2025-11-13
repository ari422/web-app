const { defineConfig } = require('@vue/cli-service')

module.exports = defineConfig({
  transpileDependencies: true,
  devServer: {
    proxy: {
      '/api': {
        target: 'https://44c02077-f536-4a43-b316-6ab86b84f99b-00-1zykncpnxn5sf.pike.replit.dev',
        changeOrigin: true,
        secure: false,
        pathRewrite: {
          '^/api': '/api'
        },
        logLevel: 'debug',
        onProxyReq: (proxyReq, req, res) => {
          console.log('🔄 Proxying:', req.method, req.url)
          proxyReq.setHeader('X-Proxy-By', 'Bot-Multy-Caim')
        },
        onError: (err, req, res) => {
          console.log('❌ Proxy error:', err.message)
          res.writeHead(500, {
            'Content-Type': 'application/json'
          })
          res.end(JSON.stringify({ 
            error: 'Proxy failed', 
            message: err.message 
          }))
        },
        onProxyRes: (proxyRes, req, res) => {
          console.log('📥 Proxy response:', proxyRes.statusCode, req.url)
          proxyRes.headers['Access-Control-Allow-Origin'] = '*'
          proxyRes.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, OPTIONS'
          proxyRes.headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization'
        }
      },
      '/ws': {
        target: 'https://44c02077-f536-4a43-b316-6ab86b84f99b-00-1zykncpnxn5sf.pike.replit.dev',
        changeOrigin: true,
        secure: false,
        ws: true,
        logLevel: 'debug'
      }
    },
    port: 8080,
    hot: true,
    allowedHosts: 'all'
  },
  configureWebpack: {
    devtool: 'source-map'
  }
})