// Defines the standard API response structure for the application.

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  result?: T;
  error?: any;
}

export interface SuccessResponse<T = any> extends ApiResponse<T> {
  success: true;
  result: T;
}

export interface FailResponse extends ApiResponse<any> {
  success: false;
}

export interface PaginatedResponse<T = any> extends SuccessResponse<{
  items: T[];
  total: number;
  page: number;
  pages: number;
}> {}
