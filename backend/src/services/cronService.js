const cron = require('node-cron');
const gameService = require('./gameService');

function startCronJobs() {
  // Every 5 minutes: check game status transitions
  cron.schedule('*/5 * * * *', () => {
    try {
      gameService.checkGameStatusTransitions();
    } catch (err) {
      console.error('Cron error (game status check):', err.message);
    }
  });

  console.log('Cron jobs started');
}

module.exports = { startCronJobs };
