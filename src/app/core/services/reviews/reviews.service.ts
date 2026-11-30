import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { IReviewsResponse, IAddReviewBody, IReview } from '../../models/ireview.interface';

@Injectable({ providedIn: 'root' })
export class ReviewsService {
  private readonly http = inject(HttpClient);



  getProductReviews(productId: string): Observable<IReviewsResponse> {
    return this.http.get<IReviewsResponse>(`${environment.baseUrl}/api/v1/products/${productId}/reviews`);
  }

  // Requires the logged-in user's `token` header (add it via your auth interceptor)
  addReview(productId: string, body: IAddReviewBody): Observable<{ status: string; data: IReview }> {
    return this.http.post<{ status: string; data: IReview }>(`${environment.baseUrl}/api/v1/products/${productId}/reviews`, body);
  }
   updateReview(reviewId: string, body: IAddReviewBody): Observable<{ status: string; data: IReview }> {
    return this.http.put<{ status: string; data: IReview }>(`${environment.baseUrl}/api/v1/reviews/${reviewId}`, body);
  }

  deleteReview(reviewId: string): Observable<unknown> {
    return this.http.delete(`${environment.baseUrl}/api/v1/reviews/${reviewId}`);
  }
}