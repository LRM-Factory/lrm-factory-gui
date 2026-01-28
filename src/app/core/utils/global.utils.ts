export class GlobalUtils {
  static booleanToString(value?: boolean): string {
    return String(value === true);
  }
  static noop(): void {
    return;
  }
}
