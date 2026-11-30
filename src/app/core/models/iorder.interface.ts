export interface IOrderItem {
  _id: string;
  count: number;
  price: number;
  product: { _id: string; title: string; imageCover: string };
}

export interface IOrder {
  _id: string;
  id: number; // the short number shown as "#11699"
  cartItems: IOrderItem[];
  shippingAddress: { details: string; phone: string; city: string };
  taxPrice: number;
  shippingPrice: number;
  totalOrderPrice: number;
  paymentMethodType: 'cash' | 'card';
  isPaid: boolean;
  isDelivered: boolean;
  createdAt: string;
}