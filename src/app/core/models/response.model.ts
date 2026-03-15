
export interface Response<T> {
    payload:   T;
    status:    number;
    message:   string;
    messages:  any[];
    isFailure: boolean;
}

export interface PagedResponse<T> {
    items: T[];
    totalItems: number;
    currentPage?: number;
    totalPages?: number;
    pageSize?: number;
}