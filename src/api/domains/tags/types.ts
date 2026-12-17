import type {
  ApiBaseResponse,
  ApiResult,
  BodyOnlyRequest,
  ParamsOnlyRequest,
  PathBodyRequest,
  PathOnlyRequest,
} from "@/api/configs/types";

// ===============================================
// Type Request and Response Container
// ===============================================

export type GetTagListRequest = ParamsOnlyRequest<TagListParams>;
export type GetTagListResponse = ApiResult<TagDto[]>;

export type CreateTagRequest = BodyOnlyRequest<CreateTagBody>;
export type CreateTagResponse = ApiResult<TagDto>;

export type UpdateTagRequest = PathBodyRequest<{ id: string }, UpdateTagBody>;
export type UpdateTagResponse = ApiResult<TagDto>;

export type DeleteTagRequest = PathOnlyRequest<{ id: string }>;
export type DeleteTagResponse = ApiBaseResponse;

// ===============================================
// Type Definition Here
// ===============================================

export type TagListParams = {
  search?: string;
};

export type CreateTagBody = {
  name: string;
  color?: string;
};

export type UpdateTagBody = {
  name?: string;
  color?: string;
};

export type TagDto = {
  id: string;
  name: string;
  slug: string;
  color: string;
  createdAt: string;
  updatedAt: string;
};
