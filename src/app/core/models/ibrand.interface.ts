export interface IBrand {
  _id: string;
  name: string;
  slug: string;
  image: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IBrandsResponse {
  results: number;
  data: IBrand[];
}

export interface IBrandResponse {
  data: IBrand;
}