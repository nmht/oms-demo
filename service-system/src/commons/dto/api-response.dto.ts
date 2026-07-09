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

export class SuccessResponse<T> extends ApiResponseDto<any> {
  constructor(message: string, result: T) {
    const wrappedResult = Array.isArray(result) ? { data: result } : result;
    super(true, message, wrappedResult);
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
