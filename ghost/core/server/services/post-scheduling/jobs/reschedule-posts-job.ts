import { Job } from '../../jobs-service/job';

/**
 * Periodically re-registers every scheduled post and page with the scheduler.
 *
 * The scheduling adapter's queue is held in memory and is only rebuilt on boot,
 * so a job whose arming is lost between boots would leave its post stuck at
 * status=scheduled and never publish it. This job re-runs rescheduleAll() on a
 * cron so a lost arming self-heals.
 */
export default class ReschedulePostsJob extends Job {
  static type = 'reschedule-posts';
}
