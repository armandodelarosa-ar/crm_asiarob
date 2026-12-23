module.exports = { apps: [{
  name: 'crm-ventas-api',
  cwd: '/home/berny/api/crm-ventas',
  script: 'server/pm2.js',
  interpreter: '/home/berny/.local/bin/node',
  instances: 1,
  exec_mode: 'fork',
  autorestart: true,
  restart_delay: 3000,
  kill_timeout: 10000,
  max_memory_restart: '450M',
  env: {NODE_ENV: 'production'}
}] }
