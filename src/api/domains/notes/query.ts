import {
  type UseMutationOptions,
  type UseQueryOptions,
  useMutation,
  useQuery,
} from "@tanstack/react-query";
import { createKey } from "@/api/configs/keys";
import type { ApiError } from "@/api/configs/types";
import { noteService } from "./service";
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

export const noteKeys = createKey("notes");

export const useGetNoteList = (
  request?: GetNoteListRequest,
  options?: Partial<UseQueryOptions<GetNoteListResponse, ApiError>>
) => {
  return useQuery({
    queryKey: noteKeys.list(request?.params),
    queryFn: () => noteService.getNoteList(request),
    ...options,
  });
};

export const useGetNoteDetail = (
  request: GetNoteDetailRequest,
  options?: Partial<UseQueryOptions<GetNoteDetailResponse, ApiError>>
) => {
  return useQuery({
    queryKey: noteKeys.detail(request.path?.id),
    queryFn: () => noteService.getNoteDetail(request),
    enabled: Boolean(request.path?.id),
    ...options,
  });
};

export const useCreateNote = (
  options?: Partial<
    UseMutationOptions<CreateNoteResponse, ApiError, CreateNoteRequest>
  >
) => {
  return useMutation({
    mutationFn: (request) => noteService.createNote(request),
    ...options,
  });
};

export const useUpdateNote = (
  options?: Partial<
    UseMutationOptions<UpdateNoteResponse, ApiError, UpdateNoteRequest>
  >
) => {
  return useMutation({
    mutationFn: (request) => noteService.updateNote(request),
    ...options,
  });
};

export const useToggleNotePin = (
  options?: Partial<
    UseMutationOptions<ToggleNotePinResponse, ApiError, ToggleNotePinRequest>
  >
) => {
  return useMutation({
    mutationFn: (request) => noteService.toggleNotePin(request),
    ...options,
  });
};

export const useDeleteNote = (
  options?: Partial<
    UseMutationOptions<DeleteNoteResponse, ApiError, DeleteNoteRequest>
  >
) => {
  return useMutation({
    mutationFn: (request) => noteService.deleteNote(request),
    ...options,
  });
};
