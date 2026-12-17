import { baseApi } from "@/api/configs/url";
import type {
  CreateNoteRequest,
  CreateNoteResponse,
  DeleteNoteRequest,
  DeleteNoteResponse,
  GetNoteDetailRequest,
  GetNoteDetailResponse,
  GetNoteListRequest,
  GetNoteListResponse,
  ToggleNotePinRequest,
  ToggleNotePinResponse,
  UpdateNoteRequest,
  UpdateNoteResponse,
} from "./types";

class NoteService {
  getNoteList(request?: GetNoteListRequest): Promise<GetNoteListResponse> {
    return baseApi.get<GetNoteListResponse>("/api/v1/notes", {
      params: request?.params,
    });
  }

  getNoteDetail(request: GetNoteDetailRequest): Promise<GetNoteDetailResponse> {
    return baseApi.get<GetNoteDetailResponse>(`/api/v1/notes/${request.path?.id}`);
  }

  createNote(request: CreateNoteRequest): Promise<CreateNoteResponse> {
    return baseApi.post<CreateNoteResponse>("/api/v1/notes", request.body);
  }

  updateNote(request: UpdateNoteRequest): Promise<UpdateNoteResponse> {
    return baseApi.patch<UpdateNoteResponse>(
      `/api/v1/notes/${request.path?.id}`,
      request.body
    );
  }

  toggleNotePin(request: ToggleNotePinRequest): Promise<ToggleNotePinResponse> {
    return baseApi.patch<ToggleNotePinResponse>(
      `/api/v1/notes/${request.path?.id}/pin`,
      request.body ?? {}
    );
  }

  deleteNote(request: DeleteNoteRequest): Promise<DeleteNoteResponse> {
    return baseApi.delete<DeleteNoteResponse>(`/api/v1/notes/${request.path?.id}`);
  }
}

export const noteService = new NoteService();
