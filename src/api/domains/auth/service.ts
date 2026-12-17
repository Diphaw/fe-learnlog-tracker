import { baseApi } from "@/api/configs/url";
import type {
  GetAuthMeResponse,
  LoginRequest,
  LoginResponse,
  LogoutAllResponse,
  LogoutRequest,
  LogoutResponse,
  RefreshTokenRequest,
  RefreshTokenResponse,
  RegisterRequest,
  RegisterResponse,
} from "./types";

class AuthService {
  register(request: RegisterRequest): Promise<RegisterResponse> {
    return baseApi.post<RegisterResponse>("/api/v1/auth/register", request.body);
  }

  login(request: LoginRequest): Promise<LoginResponse> {
    return baseApi.post<LoginResponse>("/api/v1/auth/login", request.body);
  }

  refresh(request: RefreshTokenRequest): Promise<RefreshTokenResponse> {
    return baseApi.post<RefreshTokenResponse>("/api/v1/auth/refresh", request.body);
  }

  logout(request: LogoutRequest): Promise<LogoutResponse> {
    return baseApi.post<LogoutResponse>("/api/v1/auth/logout", request.body);
  }

  logoutAll(): Promise<LogoutAllResponse> {
    return baseApi.post<LogoutAllResponse>("/api/v1/auth/logout-all");
  }

  getMe(): Promise<GetAuthMeResponse> {
    return baseApi.get<GetAuthMeResponse>("/api/v1/auth/me");
  }
}

export const authService = new AuthService();
