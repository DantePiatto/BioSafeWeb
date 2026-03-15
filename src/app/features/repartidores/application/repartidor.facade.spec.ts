import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { Response } from '../../../core/models';
import { PaginationResults } from '../../../core/models';
import { UsuarioRepartidor, RepartidorRequestCreate, RepartidorRequestUpdate } from '../domain/repartidor.model';
import { RepartidorRepository } from '../domain/repartidor.repository';
import { RepartidorFacade } from './repartidor.facade';

describe('RepartidorFacade', () => {
  let facade: RepartidorFacade;
  let repoSpy: jasmine.SpyObj<RepartidorRepository>;

  beforeEach(() => {
    repoSpy = jasmine.createSpyObj<RepartidorRepository>('RepartidorRepository', [
      'getPagination',
      'create',
      'update',
      'delete',
      'getById',
    ]);

    TestBed.configureTestingModule({
      providers: [
        RepartidorFacade,
        { provide: RepartidorRepository, useValue: repoSpy },
      ],
    });

    facade = TestBed.inject(RepartidorFacade);
  });

  it('should delegate pagination to repository', () => {
    const pagination: PaginationResults<UsuarioRepartidor> = {
      pageNumber: 1,
      pageSize: 10,
      totalNumberOfPages: 1,
      totalNumberOfRecords: 0,
      results: [],
    };
    repoSpy.getPagination.and.returnValue(of(pagination));

    facade.getPagination({ page: 1, pageSize: 10, dir: 'asc', search: '', sort: 'nombres' }).subscribe(result => {
      expect(result).toBe(pagination);
    });

    expect(repoSpy.getPagination).toHaveBeenCalledWith(1, 10, 'nombres', true, '');
  });

  it('should proxy create, update, delete and getById', () => {
    const response: Response<string> = { payload: 'ok', status: 200, message: '', messages: [], isFailure: false };
    const entity: UsuarioRepartidor = {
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

    const createPayload: RepartidorRequestCreate = {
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

    const updatePayload: RepartidorRequestUpdate = {
      id: 'rep-1',
      dni: '12345678',
      nombre: 'Juan',
      apellido: 'Perez',
      celular: '987654321',
      correo: 'juan@test.com',
      vehiculoId: 41,
      placa: 'ABC1234',
    };

    repoSpy.create.and.returnValue(of(response));
    repoSpy.update.and.returnValue(of(response));
    repoSpy.delete.and.returnValue(of(response));
    repoSpy.getById.and.returnValue(of(entity));

    facade.createRepartidor(createPayload).subscribe(res => expect(res).toBe(response));
    facade.updateRepartidor(updatePayload).subscribe(res => expect(res).toBe(response));
    facade.delete('rep-1').subscribe(res => expect(res).toBe(response));
    facade.getById('rep-1').subscribe(res => expect(res).toBe(entity));

    expect(repoSpy.create).toHaveBeenCalledWith(createPayload);
    expect(repoSpy.update).toHaveBeenCalledWith(updatePayload);
    expect(repoSpy.delete).toHaveBeenCalledWith('rep-1');
    expect(repoSpy.getById).toHaveBeenCalledWith('rep-1');
  });
});
