import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';

export interface IContactMessage {
  name: string;
  email: string;
  subject: string;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class ContactService {
  private readonly http = inject(HttpClient);

  send(payload: IContactMessage): Observable<void> {
    return this.http
      .post('https://formspree.io/f/mqpqveww', payload)
      .pipe(map(() => undefined));
  }
}