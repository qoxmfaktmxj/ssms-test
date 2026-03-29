export type ActionErrorCode =
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "VALIDATION"
  | "NOT_FOUND"
  | "UNKNOWN";

export type ActionResult<T> =
  | { success: true; data: T }
  | {
      success: false;
      error: {
        code: ActionErrorCode;
        message: string;
        details?: unknown;
      };
    };
