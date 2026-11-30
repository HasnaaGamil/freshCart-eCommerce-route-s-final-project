import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ICategoriesResponse, ICategoryResponse, ISubcategoriesResponse, ISubcategoryResponse } from '../../../core/models/icategory.interface';
import { environment } from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class CategoriesService {
  private readonly http = inject(HttpClient);

  getAllCategories(): Observable<ICategoriesResponse> {
    return this.http.get<ICategoriesResponse>(`${environment.baseUrl}/api/v1/categories`);
  }
  getSpecificCategory(id: string): Observable<ICategoryResponse> {
    return this.http.get<ICategoryResponse>(`${environment.baseUrl}/api/v1/categories/${id}`);
  }

  getSpecificSubcategory(id: string): Observable<ISubcategoryResponse> {
    return this.http.get<ISubcategoryResponse>(`${environment.baseUrl}/api/v1/subcategories/${id}`);
  }

  getSubcategories(categoryId: string): Observable<ISubcategoriesResponse> {
    return this.http.get<ISubcategoriesResponse>(`${environment.baseUrl}/api/v1/categories/${categoryId}/subcategories`);
  }
}