module.exports = {
  apps: [
    {
      name: 'vite-dev',
      script: 'npx',
      args: 'vite --host 0.0.0.0 --port 5173',
      cwd: '/workspace/template',
      env: { NODE_ENV: 'development' },
    },
  ],
};
