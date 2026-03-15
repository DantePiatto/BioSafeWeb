import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../../environments/environment';
import { PaginationResults } from '../../../core/models';

const negocioBase: NegocioResponse = {
  id: 'negocio-1',
  nombre: 'Demo',
  descripcion: 'Descripcion',
  logoUrl: '',
  tiempoEntrega: 25,
  horarios: [],
  diasEspeciales: [],
  diasRecurrentes: [],
  tipoNegocioId: 1,
  activo: true,
};
import { NegocioHttpService } from './negocio-http.service';
import { NegocioResponse } from '../domain/negocio.model';

const API_BASE = `${environment.API_URL}/api/v1/negocios`;

describe('NegocioHttpService', () => {
  let service: NegocioHttpService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [NegocioHttpService],
    });

    service = TestBed.inject(NegocioHttpService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should request pagination with correct query params', () => {
    let response: PaginationResults<NegocioResponse> | undefined;

    service.getPagination(2, 25, 'nombre', true, 'pizza').subscribe(res => {
      response = res;
    });

    const req = httpMock.expectOne(r => r.method === 'GET' && r.url === `${API_BASE}/get-pagination-by-administrador`);
    expect(req.request.params.get('PageNumber')).toBe('2');
    expect(req.request.params.get('PageSize')).toBe('25');
    expect(req.request.params.get('OrderBy')).toBe('nombre');
    expect(req.request.params.get('OrderAsc')).toBe('true');
    expect(req.request.params.get('Search')).toBe('pizza');

    const payload: PaginationResults<NegocioResponse> = {
      pageNumber: 2,
      pageSize: 25,
      totalNumberOfPages: 1,
      totalNumberOfRecords: 0,
      results: [negocioBase],
    };

    req.flush({
      payload,
      status: 200,
      message: '',
      messages: [],
      isFailure: false,
    });

    expect(response).toEqual(payload);
  });

  it('should post a new negocio via form data', () => {
    const formData = new FormData();
    formData.append('nombre', 'Demo');

    let message: string | undefined;
    service.create(formData).subscribe(res => (message = res.payload));

    const req = httpMock.expectOne({ method: 'POST', url: `${API_BASE}/register` });
    expect(req.request.body).toBe(formData);
    req.flush({ payload: 'ok', status: 200, message: '', messages: [], isFailure: false });

    expect(message).toBe('ok');
  });

  it('should update an existing negocio', () => {
    const formData = new FormData();
    formData.append('id', '123');

    let message: string | undefined;
    service.update(formData).subscribe(res => (message = res.payload));

    const req = httpMock.expectOne({ method: 'PUT', url: `${API_BASE}/update` });
    expect(req.request.body).toBe(formData);
    req.flush({ payload: 'updated', status: 200, message: '', messages: [], isFailure: false });

    expect(message).toBe('updated');
  });

  it('should get negocio by id', () => {
    let entity: NegocioResponse | undefined;

    service.getById('abc').subscribe(res => (entity = res));

    const req = httpMock.expectOne({ method: 'GET', url: `${API_BASE}/get-by-id/abc` });
    req.flush({ payload: { ...negocioBase, id: 'abc' }, status: 200, message: '', messages: [], isFailure: false });

    expect(entity).toEqual({ ...negocioBase, id: 'abc' });
  });
});
