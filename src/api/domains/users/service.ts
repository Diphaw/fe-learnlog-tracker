import { baseApi } from "@/api/configs/url";
import type {
  ChangePasswordRequest,
  ChangePasswordResponse,
  DeleteAccountResponse,
  GetUserMeResponse,
  UpdateProfileRequest,
  UpdateProfileResponse,
} from "./types";

class UserService {
  getMe(): Promise<GetUserMeResponse> {
    return baseApi.get<GetUserMeResponse>("/api/v1/users/me");
  }

  updateMe(request: UpdateProfileRequest): Promise<UpdateProfileResponse> {
    return baseApi.patch<UpdateProfileResponse>("/api/v1/users/me", request.body);
  }

  changePassword(request: ChangePasswordRequest): Promise<ChangePasswordResponse> {
    return baseApi.patch<ChangePasswordResponse>(
      "/api/v1/users/me/password",
      request.body
    );
  }

  deleteMe(): Promise<DeleteAccountResponse> {
    return baseApi.delete<DeleteAccountResponse>("/api/v1/users/me");
  }
}

export const userService = new UserService();
