import { HttpClient, HttpEvent } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class UploadService {
  constructor(private httpClient: HttpClient) {}

  /**
   * Uploads a file to the given url
   *
   * Returns a stream of HttpEvent to allow tracking the upload progress
   * @param url the url to send the file to
   * @param file the file
   */
  public uploadFile(url: string, file?: File): Observable<HttpEvent<unknown>> {
    // Return a stream of HttpEvents that include a progress report
    return this.httpClient.request('PUT', url, {
      reportProgress: true,
      observe: 'events',
      body: file
    });
  }
}
