export class ConversionSettings {
  constructor(
    public identifier = '',
    public projectId = '',
    public sources: string[] = [],
    public rules = '',
    public incoming = '',
    public outcoming = ''
  ) {}
}
