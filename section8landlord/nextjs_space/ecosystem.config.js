module.exports = {
  apps: [
    {
      name: 'course-app',
      script: 'npm',
      args: 'start',
      cwd: '/home/deployer/apps/section8/section8landlord/nextjs_space',
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
      env_file: '.env.production',
      error_file: './logs/err.log',
      out_file: './logs/out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      autorestart: true,
      max_restarts: 10,
      min_uptime: '10s',
    },
    // Uncomment if you want to run a separate instance for marketing site
    // {
    //   name: 'marketing-site',
    //   script: 'npm',
    //   args: 'start',
    //   cwd: '/home/deployer/apps/section8/section8landlord/nextjs_space',
    //   instances: 1,
    //   exec_mode: 'fork',
    //   env: {
    //     NODE_ENV: 'production',
    //     PORT: 3001,
    //   },
    //   env_file: '.env.production',
    //   error_file: './logs/marketing-err.log',
    //   out_file: './logs/marketing-out.log',
    //   log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    //   autorestart: true,
    //   max_restarts: 10,
    //   min_uptime: '10s',
    // }
  ]
};
