import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { IAddressesResponse, INewAddress } from '../../models/address.interface';

/** Needs a signed-in user: the auth interceptor adds the token. */
@Injectable({ providedIn: 'root' })
export class AddressesService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.baseUrl}/api/v1/addresses`;

  getAll(): Observable<IAddressesResponse> {
    return this.http.get<IAddressesResponse>(this.url);
  }

  add(address: INewAddress): Observable<IAddressesResponse> {
    return this.http.post<IAddressesResponse>(this.url, address);
  }

  remove(id: string): Observable<IAddressesResponse> {
    return this.http.delete<IAddressesResponse>(`${this.url}/${id}`);
  }
}