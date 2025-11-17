import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'showAfter',
  pure: false // Set to false if you want auto-updating UI (optional)
})
export class ShowAfterPipe implements PipeTransform {
  transform(createdAt: string | Date, timeInMinutes: number = 1): boolean {
    if (!createdAt) return false;

    const createdTime = new Date(createdAt).getTime();
    const now = Date.now();
    const diffInMinutes = (now - createdTime) / (1000 * 60);
    return diffInMinutes >= timeInMinutes;
  }
}
