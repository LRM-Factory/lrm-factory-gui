import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ConversionSettings } from '../model/project/conversion-settings';
import { ConversionSettingsService } from './conversion-settings.service';

describe('Test service: Conversion Settings Service', () => {
  let conversionSettingsService: ConversionSettingsService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ConversionSettingsService]
    });
    conversionSettingsService = TestBed.inject(ConversionSettingsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  describe('Create/Save', () => {
    it('Should create the conversion settings', () => {
      const conversionSettings = new ConversionSettings(
        'CONV_IDENTIFIER',
        '',
        ['sources1.json', 'sources2.json'],
        'rules.json',
        'incoming.json',
        'outcoming.json'
      );
      const conversionSettingsResponseMock = new ConversionSettings(
        'CONV_IDENTIFIER',
        'identifier',
        ['sources1.json', 'sources2.json'],
        'rules.json',
        'incoming.json',
        'outcoming.json'
      );

      let response = new ConversionSettings();
      conversionSettingsService.create(conversionSettings).subscribe(r => (response = r));

      const req = httpMock.expectOne(r => r.url === '/api/rest/v1/conversion-settings');
      expect(req.request.method).toBe('POST');

      req.flush(conversionSettingsResponseMock);

      expect(response).toBe(conversionSettingsResponseMock);
      httpMock.verify();
    });

    it('Should save the conversion settings', () => {
      const conversionSettings = new ConversionSettings(
        'CONV_IDENTIFIER',
        'IDENTIFIER',
        ['sources1.json', 'sources2.json'],
        'rules.json',
        'incoming.json',
        'outcoming.json'
      );

      let response = new ConversionSettings();
      conversionSettingsService.save(conversionSettings).subscribe(r => (response = r));

      const req = httpMock.expectOne(r => r.url === '/api/rest/v1/conversion-settings');
      expect(req.request.method).toBe('PUT');

      req.flush(conversionSettings);

      expect(response).toBe(conversionSettings);
      httpMock.verify();
    });
  });
  describe('Get', () => {
    it('Should get a conversion settings', () => {
      const conversionSettings = new ConversionSettings(
        'CONV_IDENTIFIER',
        'IDENTIFIER',
        ['sources1.json', 'sources2.json'],
        'rules.json',
        'incoming.json',
        'outcoming.json'
      );
      let response: ConversionSettings | null = new ConversionSettings();
      conversionSettingsService.getByProjectId('PROJECT_ID').subscribe(r => (response = r));

      const req = httpMock.expectOne(
        r => r.url === '/api/rest/v1/projects/PROJECT_ID/conversion-settings'
      );
      expect(req.request.method).toBe('GET');

      req.flush(conversionSettings);

      expect(response).toBe(conversionSettings);
      httpMock.verify();
    });
  });
});
