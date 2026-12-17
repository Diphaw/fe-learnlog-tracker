import {
  type UseMutationOptions,
  type UseQueryOptions,
  useMutation,
  useQuery,
} from "@tanstack/react-query";
import { createKey } from "@/api/configs/keys";
import type { ApiError } from "@/api/configs/types";
import { authService } from "./service";
import type {
  GetAuthMeResponse,
  LoginRequest,
  LoginResponse,
  LogoutAllResponse,
  LogoutRequest,
  LogoutResponse,
  RegisterRequest,
  RegisterResponse,
} from "./types";

export const authKeys = {
  ...createKey("auth"),
  me: ["auth", "me"] as const,
};

export const useGetAuthMe = (
  options?: Partial<UseQueryOptions<GetAuthMeResponse, ApiError>>
) => {
  return useQuery({
    queryKey: authKeys.me,
    queryFn: () => authService.getMe(),
    retry: false,
    ...options,
  });
};

export const useRegister = (
  options?: Partial<UseMutationOptions<RegisterResponse, ApiError, RegisterRequest>>
) => {
  return useMutation({
    mutationFn: (request) => authService.register(request),
    ...options,
  });
};

export const useLogin = (
  options?: Partial<UseMutationOptions<LoginResponse, ApiError, LoginRequest>>
) => {
  return useMutation({
    mutationFn: (request) => authService.login(request),
    ...options,
  });
};

export const useLogout = (
  options?: Partial<UseMutationOptions<LogoutResponse, ApiError, LogoutRequest>>
) => {
  return useMutation({
    mutationFn: (request) => authService.logout(request),
    ...options,
  });
};

export const useLogoutAll = (
  options?: Partial<UseMutationOptions<LogoutAllResponse, ApiError, void>>
) => {
  return useMutation({
    mutationFn: () => authService.logoutAll(),
    ...options,
  });
};
