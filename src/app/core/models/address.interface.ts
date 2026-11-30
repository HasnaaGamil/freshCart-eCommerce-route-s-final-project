export interface IAddress {
  _id: string;
  name: string;
  details: string;
  phone: string;
  city: string;
}

export interface INewAddress {
  name: string;
  details: string;
  phone: string;
  city: string;
}

/** The API answers add / remove / list with the user's full list of addresses in `data` */
export interface IAddressesResponse {
  status: string;
  message?: string;
  results?: number;
  data: IAddress[];
}