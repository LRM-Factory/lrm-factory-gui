export class GraphDBRepository {
  constructor(
    public id = '',
    public title = '',
    public description: string | null = null,
    public location = '',
    public writable = false,
    public readable = false
  ) {}
}
