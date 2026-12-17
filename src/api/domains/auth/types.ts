import type { ApiBaseResponse, ApiResult, BodyOnlyRequest } from "@/api/configs/types";
import type { UserProfileDto } from "@/api/domains/users/types";

// ===============================================
// Type Request and Response Container
// ===============================================

export type RegisterRequest = BodyOnlyRequest<RegisterBody>;
export type RegisterResponse = ApiResult<AuthTokenData>;

export type LoginRequest = BodyOnlyRequest<LoginBody>;
export type LoginResponse = ApiResult<AuthTokenData>;

export type RefreshTokenRequest = BodyOnlyRequest<RefreshTokenBody>;
export type RefreshTokenResponse = ApiResult<AuthTokenData>;

export type LogoutRequest = BodyOnlyRequest<LogoutBody>;
export type LogoutResponse = ApiBaseResponse;

export type LogoutAllResponse = ApiBaseResponse;

export type GetAuthMeResponse = ApiResult<UserProfileDto>;

// ===============================================
// Type Definition Here
// ===============================================

export type RegisterBody = {
  name: string;
  email: string;
  password: string;
};

export type LoginBody = {
  email: string;
  password: string;
};

export type RefreshTokenBody = {
  refreshToken: string;
};

export type LogoutBody = RefreshTokenBody;

export type AuthTokenData = {
  access_token: string;
  refresh_token: string;
  token_type: "bearer";
  expires_in: number;
};
