import type {
  ApiBaseResponse,
  ApiResult,
  ApiResultWithPagination,
  BaseParams,
  BodyOnlyRequest,
  ParamsOnlyRequest,
  PathBodyRequest,
  PathOnlyRequest,
} from "@/api/configs/types";
import type { TagDto } from "@/api/domains/tags/types";
import type { NoteStatus } from "@/types/models";

// ===============================================
// Type Request and Response Container
// ===============================================

export type GetNoteListRequest = ParamsOnlyRequest<NoteListParams>;
export type GetNoteListResponse = ApiResultWithPagination<NoteDto>;

export type GetNoteDetailRequest = PathOnlyRequest<{ id: string }>;
export type GetNoteDetailResponse = ApiResult<NoteDto>;

export type CreateNoteRequest = BodyOnlyRequest<CreateNoteBody>;
export type CreateNoteResponse = ApiResult<NoteDto>;

export type UpdateNoteRequest = PathBodyRequest<{ id: string }, UpdateNoteBody>;
export type UpdateNoteResponse = ApiResult<NoteDto>;

export type ToggleNotePinRequest = PathBodyRequest<
  { id: string },
  ToggleNotePinBody
>;
export type ToggleNotePinResponse = ApiResult<NoteDto>;

export type DeleteNoteRequest = PathOnlyRequest<{ id: string }>;
export type DeleteNoteResponse = ApiBaseResponse;

// ===============================================
// Type Definition Here
// ===============================================

export type NoteListParams = BaseParams & {
  search?: string;
  status?: NoteStatus;
  isPinned?: boolean;
  tags?: string | string[];
};

export type CreateNoteBody = {
  title: string;
  content: string;
  summary?: string | null;
  sourceUrl?: string | null;
  isPinned?: boolean;
  status?: NoteStatus;
  tags?: string[];
};

export type UpdateNoteBody = {
  title?: string;
  content?: string;
  summary?: string | null;
  sourceUrl?: string | null;
  isPinned?: boolean;
  status?: NoteStatus;
  tags?: string[];
};

export type ToggleNotePinBody = {
  isPinned?: boolean;
};

export type NoteDto = {
  id: string;
  title: string;
  content: string;
  summary: string | null;
  sourceUrl: string | null;
  isPinned: boolean;
  status: NoteStatus;
  tags: TagDto[];
  createdAt: string;
  updatedAt: string;
};
