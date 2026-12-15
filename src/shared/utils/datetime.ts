export class DateTimeHelper {
  private static readonly PAD_LENGTH = 2;

  private readonly date: Date | null;

  private constructor(date: Date | null) {
    this.date = date;
  }

  static from(raw: string | null | undefined): DateTimeHelper {
    if (typeof raw !== 'string' || raw === '') {
      return new DateTimeHelper(null);
    }
    const normalized = raw.includes(' ') ? raw.replace(' ', 'T') : raw;
    const parsed = new Date(normalized);
    return new DateTimeHelper(Number.isNaN(parsed.getTime()) ? null : parsed);
  }

  static now(): DateTimeHelper {
    return new DateTimeHelper(new Date());
  }

  static compareAscending(first: string, second: string): number {
    const firstDate = DateTimeHelper.from(first).date;
    const secondDate = DateTimeHelper.from(second).date;
    if (firstDate === null && secondDate === null) {
      return 0;
    }
    if (firstDate === null) {
      return 1;
    }
    if (secondDate === null) {
      return -1;
    }
    return firstDate.getTime() - secondDate.getTime();
  }

  static compareDescending(first: string, second: string): number {
    const firstDate = DateTimeHelper.from(first).date;
    const secondDate = DateTimeHelper.from(second).date;
    if (firstDate === null && secondDate === null) {
      return 0;
    }
    if (firstDate === null) {
      return 1;
    }
    if (secondDate === null) {
      return -1;
    }
    return secondDate.getTime() - firstDate.getTime();
  }

  private static pad(value: number): string {
    return String(value).padStart(DateTimeHelper.PAD_LENGTH, '0');
  }

  toIsoString(): string {
    return this.date === null ? '' : this.date.toISOString();
  }

  formatMessage(): string {
    if (this.date === null) return '';
    const clock = `${DateTimeHelper.pad(this.date.getHours())}:${DateTimeHelper.pad(this.date.getMinutes())}`;
    const day = `${DateTimeHelper.pad(this.date.getDate())}/${DateTimeHelper.pad(this.date.getMonth() + 1)}/${this.date.getFullYear()}`;
    return `${clock} ${day}`;
  }
}
