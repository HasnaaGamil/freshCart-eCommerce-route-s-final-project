export interface ILoginRequest {
  email: string;
  password: string;
}

export interface IAuthUser {
  name: string;
  email: string;
  role: string;
  phone?: string;
}

/** POST /api/v1/auth/signin */
export interface ILoginResponse {
  message: string;
  user: IAuthUser;
  token: string;
}

/** POST /api/v1/auth/signup */
export interface IRegisterRequest {
  name: string;
  email: string;
  password: string;
  rePassword: string;
  phone: string;
}