export interface PaginationResults<T> {
    pageNumber:           number;
    pageSize:             number;
    totalItems?:          number;      // API nuevo (producción)
    totalPages?:          number;      // API nuevo (producción)
    results:              T[];
}
