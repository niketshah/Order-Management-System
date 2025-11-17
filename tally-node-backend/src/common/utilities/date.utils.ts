import moment from 'moment';
import 'moment-timezone';

export class DateUtil {
  /**
   * This method will return time different from current time to next day start time(12:00 AM) in seconds
   */
  static getTimeDifferentOf12Am(): number {
    const now = moment.tz('Asia/Kolkata');
    const nextMidnight = DateUtil.getStartOfDay().add(1, 'day');
    return nextMidnight.diff(now, 'seconds');
  }

  /**
   * This method will return start time of day
   */
  static getStartOfDay() {
    return moment.tz('Asia/Kolkata').startOf('day');
  }

  static addDayInDate(date: string, day: number = 0) {
    if (date) {
      return moment(date, 'YYYY-MM-DD').add(day, 'days').format('YYYY-MM-DD');
    } else {
      return '';
    }
  }
}
