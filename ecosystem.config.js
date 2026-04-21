module.exports = {
  apps: [{
    name: 'cnt-label-system',
    script: './src/server.js',
    instances: 1,
    exec_mode: 'fork',
    watch: false,
    env: {
      NODE_ENV: 'production',
      PORT: 7500
    }
  }]
};
