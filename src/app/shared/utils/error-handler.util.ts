import { HttpErrorResponse } from '@angular/common/http';

export function extractErrorMessage(error: any, fallback: string): string {
  if (error instanceof HttpErrorResponse) {
    return error.error?.message || error.message || fallback;
  }

  return error?.error?.message || error?.message || fallback;
}

export function extractErrorMessages(error: any): string[] {
  if (error instanceof HttpErrorResponse) {
    return error.error?.messages || error.error?.errors || [];
  }

  return error?.error?.messages || error?.messages || [];
}
