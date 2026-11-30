export interface IReview {
  _id: string;
  review: string;
  rating: number;
  product: string;
  // The API returns the user populated on GET; it may be just an id string on POST.
  user: { _id: string; name: string } | string;
  createdAt: string;
  updatedAt: string;
}

export interface IReviewsResponse {
  results: number;
  metadata?: { currentPage: number; numberOfPages: number; limit: number; nextPage?: number };
  data: IReview[];
}

export interface IAddReviewBody {
  review: string;
  rating: number;
}