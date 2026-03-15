import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../../environments/environment';
import { PaginationResults } from '../../../core/models';
import { Response } from '../../../core/models/response.model';
import { UsuarioRepartidor, RepartidorRequestCreate, RepartidorRequestUpdate } from '../domain/repartidor.model';
import { RepartidorHttpService } from './repartidor-http.service';

const API_BASE = `${environment.API_URL}/api/v1/repartidores`;

const usuarioBase: UsuarioRepartidor = {
  ids: '1',
  nombres: 'Juan',
  apellidos: 'Perez',
  dni: '12345678',
  celular: '987654321',
  sexo: '121',
  correo: 'juan@test.com',
  repartidor: {
    id: 'rep-1',
    vehiculoId: '41',
    placa: 'ABC1234',
    activo: true,
    vehiculo: {
      id: '41',
      nombre: 'Moto',
      abreviatura: null,
      descripcion: null,
      dependencia: 0,
      nivel: '1',
      valor: '1',
    },
  },
};

describe('RepartidorHttpService', () => {
  let service: RepartidorHttpService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [RepartidorHttpService],
    });

    service = TestBed.inject(RepartidorHttpService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should request pagination with expected params', () => {
    let response: PaginationResults<UsuarioRepartidor> | undefined;

    service.getPagination(1, 10, 'nombres', true, 'juan').subscribe(res => (response = res));

    const req = httpMock.expectOne(r => r.method === 'GET' && r.url === `${API_BASE}/get-pagination-repartidores`);
    expect(req.request.params.get('PageNumber')).toBe('1');
    expect(req.request.params.get('PageSize')).toBe('10');
    expect(req.request.params.get('OrderBy')).toBe('nombres');
    expect(req.request.params.get('OrderAsc')).toBe('true');
    expect(req.request.params.get('Search')).toBe('juan');

    const payload: PaginationResults<UsuarioRepartidor> = {
      pageNumber: 1,
      pageSize: 10,
      totalNumberOfPages: 1,
      totalNumberOfRecords: 1,
      results: [usuarioBase],
    };

    req.flush({ payload, status: 200, message: '', messages: [], isFailure: false });
    expect(response).toEqual(payload);
  });

  it('should create repartidor', () => {
    const payload: RepartidorRequestCreate = {
      dni: '12345678',
      nombre: 'Juan',
      apellido: 'Perez',
      celular: '987654321',
      sexoId: '121',
      correo: 'juan@test.com',
      password: '123456',
      vehiculoId: 41,
      placa: 'ABC1234',
    };

    let result: Response<string> | undefined;
    service.create(payload).subscribe(res => (result = res));

    const req = httpMock.expectOne({ method: 'POST', url: `${API_BASE}/register` });
    expect(req.request.body).toEqual(payload);

    const response: Response<string> = { payload: 'ok', status: 200, message: '', messages: [], isFailure: false };
    req.flush(response);
    expect(result).toEqual(response);
  });

  it('should update repartidor', () => {
    const payload: RepartidorRequestUpdate = {
      id: 'rep-1',
      dni: '12345678',
      nombre: 'Juan',
      apellido: 'Perez',
      celular: '987654321',
      correo: 'juan@test.com',
      vehiculoId: 41,
      placa: 'ABC1234',
    };

    service.update(payload).subscribe();
    const req = httpMock.expectOne({ method: 'PUT', url: `${API_BASE}/update` });
    expect(req.request.body).toEqual(payload);
    req.flush({ payload: 'updated', status: 200, message: '', messages: [], isFailure: false });
  });

  it('should get repartidor by id', () => {
    let entity: UsuarioRepartidor | undefined;
    service.getById('rep-1').subscribe(res => (entity = res));

    const req = httpMock.expectOne({ method: 'GET', url: `${API_BASE}/get-by-id/rep-1` });
    req.flush({ payload: usuarioBase, status: 200, message: '', messages: [], isFailure: false });

    expect(entity).toEqual(usuarioBase);
  });

  it('should delete repartidor', () => {
    let response: Response<string> | undefined;
    service.delete('rep-1').subscribe(res => (response = res));

    const req = httpMock.expectOne({ method: 'DELETE', url: `${API_BASE}/delete/rep-1` });
    req.flush({ payload: 'deleted', status: 200, message: '', messages: [], isFailure: false });

    expect(response?.payload).toBe('deleted');
  });
});
