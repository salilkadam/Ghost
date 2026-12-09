const logging = require('@tryghost/logging');
const ReschedulePostsJob = require('./reschedule-posts-job').default;

const hasScheduled = {
  reschedule: false,
};

// A scheduled post that misses its arming does not fail loudly: it stays
// status=scheduled and simply never publishes. Re-arm often enough that a lost
// job self-heals well inside the gap a reader would notice, and randomise the
// minute so instances do not all rebuild the queue at the same instant.
const RESCHEDULE_CRON = '13 */6 * * *';

function alreadyScheduledOrTest() {
  return hasScheduled.reschedule || process.env.NODE_ENV?.startsWith('test');
}

module.exports = {
  async scheduleReschedulePostsJob(jobsService) {
    if (alreadyScheduledOrTest()) {
      return;
    }

    logging.info(`[Background Job] reschedule-posts scheduled at ${RESCHEDULE_CRON}`);
    await jobsService.scheduleRecurring(new ReschedulePostsJob(), { cron: RESCHEDULE_CRON });

    hasScheduled.reschedule = true;
  },
};
