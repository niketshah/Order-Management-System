import { EAppName } from './db.utils';

export class AppNameUtils {
  static appName: EAppName;

  static validateAppName() {
    const tAppName: EAppName = process.argv[2] as EAppName;
    if (!tAppName) {
      throw new Error('App Name is required in process.argv');
    }
    if (!Object.values(EAppName).includes(tAppName)) {
      throw new Error(`App Name must be in ${Object.values(EAppName)}`);
    }
    this.appName = tAppName;
    return this.appName;
  }

  static getAppName() {
    if (this.appName) return this.appName;
    return this.validateAppName();
  }
}
