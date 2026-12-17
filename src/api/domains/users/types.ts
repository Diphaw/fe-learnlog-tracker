import type { ApiBaseResponse, ApiResult, BodyOnlyRequest } from "@/api/configs/types";

// ===============================================
// Type Request and Response Container
// ===============================================

export type GetUserMeResponse = ApiResult<UserProfileDto>;

export type UpdateProfileRequest = BodyOnlyRequest<UpdateProfileBody>;
export type UpdateProfileResponse = ApiResult<UserProfileDto>;

export type ChangePasswordRequest = BodyOnlyRequest<ChangePasswordBody>;
export type ChangePasswordResponse = ApiBaseResponse;

export type DeleteAccountResponse = ApiBaseResponse;

// ===============================================
// Type Definition Here
// ===============================================

export type UserRole = "USER" | "ADMIN";

export type UserProfileDto = {
  id: string;
  email: string;
  name: string;
  avatarUrl: string | null;
  timezone: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
};

export type UpdateProfileBody = {
  name?: string;
  avatarUrl?: string | null;
  timezone?: string;
};

export type ChangePasswordBody = {
  currentPassword: string;
  newPassword: string;
};
