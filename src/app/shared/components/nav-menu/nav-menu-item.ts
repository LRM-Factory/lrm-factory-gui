export class NavMenuItem {
  get activatedByPaths(): string[] {
    return [this.path, ...this.alsoActivatedBy].filter(Boolean);
  }
  constructor(
    public path: string,
    public label: string,
    public children: NavMenuItem[] = [],
    public alsoActivatedBy: string[] = [],
    public icon?: string,
    public customClass?: string
  ) {}
}
