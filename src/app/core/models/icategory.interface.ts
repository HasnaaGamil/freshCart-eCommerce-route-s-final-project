export interface ICategory {
  _id: string;
  name: string;
  slug: string;
  image: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ICategoriesResponse {
  results: number;
  data: ICategory[];
}

export interface ICategoryResponse {
  data: ICategory;
}

export interface ISubcategory {
  _id: string;
  name: string;
  slug: string;
  /** id of the parent category */
  category: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ISubcategoriesResponse {
  results: number;
  data: ISubcategory[];
}

export interface ISubcategoryResponse {
  data: ISubcategory;
}