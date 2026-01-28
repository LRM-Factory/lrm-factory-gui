import { ConversionSettings } from './conversion-settings';

describe('Test domain: Conversion Settings', () => {
  it('Getter and Setter', () => {
    const conversionSettings = new ConversionSettings(
      'CONV_IDENTIFIER',
      'identifier',
      ['sources1.json', 'sources2.json'],
      'rules.json',
      'incoming.json',
      'outcoming.json'
    );

    expect(conversionSettings.identifier).toEqual('CONV_IDENTIFIER');
    expect(conversionSettings.projectId).toEqual('identifier');
    expect(conversionSettings.sources).toHaveSize(2);
    expect(conversionSettings.sources).toContain('sources1.json');
    expect(conversionSettings.sources).toContain('sources2.json');
    expect(conversionSettings.rules).toEqual('rules.json');
    expect(conversionSettings.incoming).toEqual('incoming.json');
    expect(conversionSettings.outcoming).toEqual('outcoming.json');
  });
});
