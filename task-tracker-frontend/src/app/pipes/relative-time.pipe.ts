import { Pipe, PipeTransform } from '@angular/core';

// A PIPE transforms a value for display right in the template:
//   {{ task.createdAt | relativeTime }}  ->  "2 hours ago"
// It's Angular's version of calling a formatting helper inside JSX,
// e.g. {formatRelative(task.createdAt)}. Built-in pipes include `date`,
// `uppercase`, `currency`, etc. - this one is custom.
//
// Pipes are "pure" by default: Angular only re-runs transform() when the
// INPUT changes, not on every change-detection cycle. That's cheap, and fine
// here - the label refreshes whenever the list re-renders or the page loads.
@Pipe({
  name: 'relativeTime',
  standalone: true
})
export class RelativeTimePipe implements PipeTransform {
  private formatter = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

  transform(value: string | Date | undefined | null, now: Date = new Date()): string {
    if (!value) return '';
    const seconds = Math.round((new Date(value).getTime() - now.getTime()) / 1000);
    const abs = Math.abs(seconds);

    if (abs < 45) return 'just now';
    if (abs < 3600) return this.formatter.format(Math.round(seconds / 60), 'minute');
    if (abs < 86400) return this.formatter.format(Math.round(seconds / 3600), 'hour');
    if (abs < 86400 * 30) return this.formatter.format(Math.round(seconds / 86400), 'day');
    return new Date(value).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' });
  }
}
