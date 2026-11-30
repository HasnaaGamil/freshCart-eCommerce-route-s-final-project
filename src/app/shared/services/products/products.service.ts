import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { IProductsResponse } from '../../../core/models/Iproduct.interface';

@Injectable({
    providedIn: 'root',
})
export class ProductsService {
   
    private readonly httpClint=inject(HttpClient);
    getAllProducts():Observable<any> {
        return this.httpClint.get(`${environment.baseUrl}/api/v1/products`);
    }   
    getSpecificProduct(productId: String):Observable<any> {
        return this.httpClint.get(`${environment.baseUrl}/api/v1/products/${productId}`);
    }   
    getProducts(filters: { category?: string; subcategory?: string; brand?: string } = {}) {
  let params = new HttpParams();
  if (filters.category) params = params.set('category[in]', filters.category);
  if (filters.subcategory) params = params.set('subcategory[in]', filters.subcategory);
  if (filters.brand) params = params.set('brand[in]', filters.brand);
  return this.httpClint.get<IProductsResponse>(`${environment.baseUrl}/api/v1/products`, { params });
}
}
