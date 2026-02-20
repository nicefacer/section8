module.exports = {
  apps: [
    {
      name: 'section8-course',
      script: 'npm',
      args: 'start',
      cwd: '/var/www/section8/section8landlord/project',
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'production',
        PORT: 3005,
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
    //   cwd: '/var/www/section8/section8landlord/project',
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
