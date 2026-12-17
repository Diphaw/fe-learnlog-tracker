import {
  type UseMutationOptions,
  type UseQueryOptions,
  useMutation,
  useQuery,
} from "@tanstack/react-query";
import { createKey } from "@/api/configs/keys";
import type { ApiError } from "@/api/configs/types";
import { userService } from "./service";
import type {
  ChangePasswordRequest,
  ChangePasswordResponse,
  DeleteAccountResponse,
  GetUserMeResponse,
  UpdateProfileRequest,
  UpdateProfileResponse,
} from "./types";

export const userKeys = {
  ...createKey("users"),
  me: ["users", "me"] as const,
};

export const useGetUserMe = (
  options?: Partial<UseQueryOptions<GetUserMeResponse, ApiError>>
) => {
  return useQuery({
    queryKey: userKeys.me,
    queryFn: () => userService.getMe(),
    retry: false,
    ...options,
  });
};

export const useUpdateProfile = (
  options?: Partial<
    UseMutationOptions<UpdateProfileResponse, ApiError, UpdateProfileRequest>
  >
) => {
  return useMutation({
    mutationFn: (request) => userService.updateMe(request),
    ...options,
  });
};

export const useChangePassword = (
  options?: Partial<
    UseMutationOptions<ChangePasswordResponse, ApiError, ChangePasswordRequest>
  >
) => {
  return useMutation({
    mutationFn: (request) => userService.changePassword(request),
    ...options,
  });
};

export const useDeleteAccount = (
  options?: Partial<UseMutationOptions<DeleteAccountResponse, ApiError, void>>
) => {
  return useMutation({
    mutationFn: () => userService.deleteMe(),
    ...options,
  });
};
