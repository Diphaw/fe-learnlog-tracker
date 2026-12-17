import {
  type UseMutationOptions,
  type UseQueryOptions,
  useMutation,
  useQuery,
} from "@tanstack/react-query";
import { createKey } from "@/api/configs/keys";
import type { ApiError } from "@/api/configs/types";
import { tagService } from "./service";
import type {
  CreateTagRequest,
  CreateTagResponse,
  DeleteTagRequest,
  DeleteTagResponse,
  GetTagListRequest,
  GetTagListResponse,
  UpdateTagRequest,
  UpdateTagResponse,
} from "./types";

export const tagKeys = createKey("tags");

export const useGetTagList = (
  request?: GetTagListRequest,
  options?: Partial<UseQueryOptions<GetTagListResponse, ApiError>>
) => {
  return useQuery({
    queryKey: tagKeys.list(request?.params),
    queryFn: () => tagService.getTagList(request),
    ...options,
  });
};

export const useCreateTag = (
  options?: Partial<UseMutationOptions<CreateTagResponse, ApiError, CreateTagRequest>>
) => {
  return useMutation({
    mutationFn: (request) => tagService.createTag(request),
    ...options,
  });
};

export const useUpdateTag = (
  options?: Partial<UseMutationOptions<UpdateTagResponse, ApiError, UpdateTagRequest>>
) => {
  return useMutation({
    mutationFn: (request) => tagService.updateTag(request),
    ...options,
  });
};

export const useDeleteTag = (
  options?: Partial<UseMutationOptions<DeleteTagResponse, ApiError, DeleteTagRequest>>
) => {
  return useMutation({
    mutationFn: (request) => tagService.deleteTag(request),
    ...options,
  });
};
