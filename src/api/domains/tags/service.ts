import { baseApi } from "@/api/configs/url";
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

class TagService {
  getTagList(request?: GetTagListRequest): Promise<GetTagListResponse> {
    return baseApi.get<GetTagListResponse>("/api/v1/tags", {
      params: request?.params,
    });
  }

  createTag(request: CreateTagRequest): Promise<CreateTagResponse> {
    return baseApi.post<CreateTagResponse>("/api/v1/tags", request.body);
  }

  updateTag(request: UpdateTagRequest): Promise<UpdateTagResponse> {
    return baseApi.patch<UpdateTagResponse>(
      `/api/v1/tags/${request.path?.id}`,
      request.body
    );
  }

  deleteTag(request: DeleteTagRequest): Promise<DeleteTagResponse> {
    return baseApi.delete<DeleteTagResponse>(`/api/v1/tags/${request.path?.id}`);
  }
}

export const tagService = new TagService();
