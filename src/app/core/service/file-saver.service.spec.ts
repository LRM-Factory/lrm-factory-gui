import * as fileSaver from 'file-saver';
import { FileSaverService } from './file-saver.service';
import { TestBed } from '@angular/core/testing';

describe('Test FileSaverService', () => {
  let service: FileSaverService;
  let saveAsSpy: jasmine.Spy;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [FileSaverService]
    });

    service = TestBed.inject(FileSaverService);
    saveAsSpy = spyOn(fileSaver, 'saveAs');
  });
  it('should call saveAs with the given blob and file name', () => {
    const blob = new Blob(['test'], { type: 'text/plain' });
    const fileName = 'test.txt';

    service.saveAs(blob, fileName);

    expect(saveAsSpy).toHaveBeenCalledWith(blob, fileName);
  });

  it('should not call saveAs if blob is undefined', () => {
    service.saveAs(undefined, 'test.txt');

    expect(saveAsSpy).not.toHaveBeenCalled();
  });
});
