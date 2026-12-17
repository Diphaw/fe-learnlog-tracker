/**
 * Shared fields present in every API response from be-learnlog-tracker
 */
export type ApiBaseResponse = {
  statusCode: number;
  code: string;
  message: string;
};

/**
 * Pagination metadata returned alongside paginated list responses
 */
export type PaginationMeta = {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

/**
 * Single-item or array API response
 */
export type ApiResult<T> = ApiBaseResponse & {
  data: T;
};

/**
 * Paginated list API response
 */
export type ApiResultWithPagination<T> = ApiBaseResponse & {
  data: T[];
  meta: PaginationMeta;
};

export type ValidationFieldError = {
  field: string;
  message: string;
};

/**
 * API error response from GlobalExceptionFilter
 */
export type ApiError = ApiBaseResponse & {
  errors?: ValidationFieldError[] | Record<string, unknown>;
};

export type BaseRequest<
  TPath = Record<string, string>,
  TParams = Record<string, unknown>,
  TBody = Record<string, unknown>,
  THeader = Record<string, unknown>,
> = {
  path?: TPath;
  params?: TParams;
  body?: TBody;
  headers?: THeader;
};

export type ParamsOnlyRequest<
  TParams extends Record<string, unknown>,
  THeader = never,
> = BaseRequest<never, TParams, never, THeader>;

export type PathOnlyRequest<
  TPath extends Record<string, number | string>,
  THeader = never,
> = BaseRequest<TPath, never, never, THeader>;

export type BodyOnlyRequest<
  TBody extends Record<string, unknown> | FormData,
  THeader = never,
> = BaseRequest<never, never, TBody, THeader>;

export type PathBodyRequest<
  TPath extends Record<string, number | string>,
  TBody extends Record<string, unknown> | FormData,
  THeader = never,
> = BaseRequest<TPath, never, TBody, THeader>;

export type PathParamsRequest<
  TPath extends Record<string, string>,
  TParams extends Record<string, unknown>,
  THeader = never,
> = BaseRequest<TPath, TParams, never, THeader>;

export type ParamsBodyRequest<
  TParams extends Record<string, unknown>,
  TBody extends Record<string, unknown>,
  THeader = never,
> = BaseRequest<never, TParams, TBody, THeader>;

export type FullRequest<
  TPath extends Record<string, string>,
  TQuery extends Record<string, unknown>,
  TBody extends Record<string, unknown>,
  THeader = never,
> = BaseRequest<TPath, TQuery, TBody, THeader>;

export type BaseParams = {
  page?: number;
  limit?: number;
  sortOrder?: "asc" | "desc";
};
