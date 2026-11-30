import { IProduct } from './Iproduct.interface';

/** One line of the cart as the app uses it */
export interface CartItem {
  product: IProduct;
  quantity: number;
  /** Price per unit that is charged */
  price: number;
}

/** GET /api/v1/cart (products are populated) */
export interface ICartApiResponse {

  status: string;
  numOfCartItems: number;
  cartId: string;
  data: {
    products: { count: number; _id: string; price: number; product: IProduct | string }[];
    totalCartPrice: number;
  };
}

/** GET /api/v1/wishlist */
export interface IWishlistApiResponse {
  status: string;
  count: number;
  data: IProduct[];
}