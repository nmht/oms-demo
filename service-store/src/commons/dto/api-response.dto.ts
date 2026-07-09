export class ApiResponseDto<T> {
  success: boolean;
  message: string;
  result: T;
  constructor(success: boolean, message: string, result: T) {
    this.success = success;
    this.message = message;
    this.result = result;
  }
}

export class SuccessResponse<T> extends ApiResponseDto<T> {
  constructor(message: string, result: T) {
    super(true, message, result);
  }
}

export class FailureResponse extends ApiResponseDto<null> {
  error?: any;
  constructor(message: string, error?: any) {
    super(false, message, null);
    if (error) {
      this.error = error;
    }
  }
}

/**
 * Generic paginated result shape returned by list/findAll endpoints.
 */
export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pages: number;
}
