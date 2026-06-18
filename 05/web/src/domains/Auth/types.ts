/** Request/response shapes for the auth + users endpoints of ../api. */

export type SigninDto = {
  email: string;
  password: string;
};

export type SignupDto = {
  email: string;
  nickname: string;
  password: string;
};

export type TokenResponseDto = {
  access_token: string;
  expires_at: string;
};

export type AuthUser = {
  id: number;
  email: string;
  nickname: string;
  created_at: string;
};

/** Field constraints mirrored from the backend Pydantic schemas. */
export const NICKNAME_MIN_LENGTH = 2;
export const NICKNAME_MAX_LENGTH = 8;
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 256;
