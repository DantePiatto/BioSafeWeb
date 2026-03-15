import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { PaginationResults, Response } from '../../../core/models';
import { NegocioResponse } from '../domain/negocio.model';
import { NegocioRepository } from '../domain/negocio.repository';
import { NegocioFacade } from './negocio.facade';

describe('NegocioFacade', () => {
  let facade: NegocioFacade;
  let repoSpy: jasmine.SpyObj<NegocioRepository>;

  beforeEach(() => {
    repoSpy = jasmine.createSpyObj<NegocioRepository>('NegocioRepository', ['getPagination', 'create', 'update', 'getById']);

    TestBed.configureTestingModule({
      providers: [
        NegocioFacade,
        { provide: NegocioRepository, useValue: repoSpy },
      ],
    });

    facade = TestBed.inject(NegocioFacade);
  });

  it('should delegate pagination requests to repository', () => {
    const expected: PaginationResults<NegocioResponse> = {
      pageNumber: 1,
      pageSize: 10,
      totalNumberOfPages: 1,
      totalNumberOfRecords: 0,
      results: [],
    };
    repoSpy.getPagination.and.returnValue(of(expected));

    facade.getPagination({ page: 1, pageSize: 10, dir: 'asc', search: '', sort: 'nombre' }).subscribe(result => {
      expect(result).toBe(expected);
    });

    expect(repoSpy.getPagination).toHaveBeenCalledWith(1, 10, 'nombre', true, '');
  });

  it('should delegate create/update/getById to repository', () => {
    const response: Response<string> = { payload: 'ok', status: 200, message: '', messages: [], isFailure: false };
    repoSpy.create.and.returnValue(of(response));
    repoSpy.update.and.returnValue(of(response));
    repoSpy.getById.and.returnValue(of({ id: '1' } as NegocioResponse));

    const formData = new FormData();

    facade.createRestaurante(formData).subscribe(res => expect(res).toBe(response));
    facade.updateRestaurante(formData).subscribe(res => expect(res).toBe(response));
    facade.getById('1').subscribe(res => expect(res).toEqual({ id: '1' } as NegocioResponse));

    expect(repoSpy.create).toHaveBeenCalledWith(formData);
    expect(repoSpy.update).toHaveBeenCalledWith(formData);
    expect(repoSpy.getById).toHaveBeenCalledWith('1');
  });
});
