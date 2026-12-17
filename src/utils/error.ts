import type { ValidationFieldError } from "@/api/configs/types";

function isValidationErrorArray(value: unknown): value is ValidationFieldError[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        typeof item === "object" &&
        item !== null &&
        "field" in item &&
        "message" in item &&
        typeof (item as ValidationFieldError).field === "string" &&
        typeof (item as ValidationFieldError).message === "string"
    )
  );
}

export function getValidationErrors(error: unknown): ValidationFieldError[] {
  if (!error || typeof error !== "object" || !("errors" in error)) {
    return [];
  }
  const rawErrors = (error as { errors?: unknown }).errors;
  return isValidationErrorArray(rawErrors) ? rawErrors : [];
}

export function getErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again."
): string {
  if (typeof error === "string" && error.trim()) return error;

  const fieldErrors = getValidationErrors(error);
  if (fieldErrors.length > 0) {
    return fieldErrors.map((e) => e.message).join(". ");
  }

  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }

  if (error && typeof error === "object" && "message" in error) {
    const msg = (error as { message?: unknown }).message;
    if (typeof msg === "string" && msg.trim()) {
      return msg;
    }
  }

  return fallback;
}
