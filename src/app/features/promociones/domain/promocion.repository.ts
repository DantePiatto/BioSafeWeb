import { Observable } from "rxjs";
import { Promocion, PromocionCreateDto, PromocionUpdateDto, PromocionSucursal } from "./promocion.model";
import { Response } from "../../../core/models/response.model";
import { PaginationResults } from "../../../core/models";

export interface GetPromocionesParams {
    pageNumber: number;
    pageSize: number;
    sucursalId?: string;
    negocioId?: string;
}

export abstract class PromocionRepository {
    abstract getPagination(params: GetPromocionesParams): Observable<PaginationResults<Promocion>>;
    abstract create(dto: PromocionCreateDto): Observable<Response<Promocion>>;
    abstract update(dto: PromocionUpdateDto): Observable<Response<Promocion>>;
    abstract delete(id: string): Observable<Response<void>>;
    abstract getById(id: string): Observable<Response<Promocion>>;
    abstract getSucursalesByPromocion(promocionId: string): Observable<PromocionSucursal[]>;
}
