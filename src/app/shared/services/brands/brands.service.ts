import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { IBrandResponse, IBrandsResponse } from '../../../core/models/ibrand.interface';
import { environment } from '../../../../environments/environment.development';

@Injectable({ providedIn: 'root' })
export class BrandsService {
  private readonly http = inject(HttpClient);
  getAllBrands(): Observable<IBrandsResponse> {
    return this.http.get<IBrandsResponse>(`${environment.baseUrl}/api/v1/brands`);
  }
  getSpecificBrand(id: string): Observable<IBrandResponse> {
    return this.http.get<IBrandResponse>(`${environment.baseUrl}/api/v1/brands/${id}`);
  }
}