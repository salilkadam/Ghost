const logging = require('@tryghost/logging');
const ReschedulePostsJob = require('./reschedule-posts-job').default;

const hasScheduled = {
  reschedule: false,
};

// A scheduled post that misses its arming does not fail loudly: it stays
// status=scheduled and simply never publishes. Re-arm often enough that a lost
// job self-heals well inside the gap a reader would notice, and randomise the
// minute so instances do not all rebuild the queue at the same instant.
// Six fields, seconds first: JobsService validates with cron-validate's
// `useSeconds: true`, and a bare minute value in a five-field expression is
// rejected ("13 */6 * * *" throws IncorrectUsageError). The leading 0 is the
// seconds field; minute 13 keeps the fire time off the top of the hour.
const RESCHEDULE_CRON = '0 13 */6 * * *';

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
