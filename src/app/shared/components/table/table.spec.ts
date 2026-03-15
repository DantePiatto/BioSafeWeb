import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Table } from './table';
import { SortDir, TableHeader } from '../../../core/models';

@Component({
  standalone: true,
  imports: [Table],
  template: `
    <app-table
      [headers]="headers"
      [rows]="rows"
      [total]="total"
      [pageIndex]="pageIndex"
      [pageSize]="pageSize"
      [sortKey]="sortKey"
      [sortDir]="sortDir"
      (sortChange)="onSort($event)"
      (pageChange)="onPage($event)"
      (pageSizeChange)="onPageSize($event)"
    >
      <ng-template let-row>
        <tr class="data-row"><td class="px-4 py-2">{{ row.nombre }}</td></tr>
      </ng-template>
    </app-table>
  `,
})
class TableHostComponent {
  headers: TableHeader[] = [
    { label: 'Nombre', key: 'nombre', sortable: true, align: 'left' },
    { label: 'Estado', key: 'estado', sortable: false, align: 'left' },
  ];
  rows = [{ id: '1', nombre: 'Pizza', estado: 'Activo' }];
  total = 20;
  pageIndex = 1;
  pageSize = 10;
  sortKey = 'nombre';
  sortDir: SortDir = 'asc';

  lastSort?: { key?: string; dir: SortDir };
  lastPage?: number;
  lastPageSize?: number;

  onSort(event: { key?: string; dir: SortDir }) {
    this.lastSort = event;
  }

  onPage(page: number) {
    this.lastPage = page;
  }

  onPageSize(size: number) {
    this.lastPageSize = size;
  }
}

describe('Table component', () => {
  let fixture: ComponentFixture<TableHostComponent>;
  let host: TableHostComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TableHostComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(TableHostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should render headers and rows', () => {
    const headers = fixture.debugElement.queryAll(By.css('thead th'));
    expect(headers.length).toBe(2);
    expect(headers[0].nativeElement.textContent).toContain('Nombre');

    const rows = fixture.debugElement.queryAll(By.css('tbody .data-row'));
    expect(rows.length).toBe(1);
    expect(rows[0].nativeElement.textContent).toContain('Pizza');
  });

  it('should emit sortChange when sortable header clicked', () => {
    const firstHeader = fixture.debugElement.query(By.css('thead th'));
    firstHeader.triggerEventHandler('click');
    expect(host.lastSort).toEqual({ key: 'nombre', dir: 'desc' });
  });

  it('should emit pageChange when pagination button clicked', () => {
    host.pageIndex = 2;
    fixture.detectChanges();

    const prevButton = fixture.debugElement.query(By.css('button'));
    prevButton.triggerEventHandler('click');
    expect(host.lastPage).toBe(1);
  });

  it('should emit pageSizeChange when page size changes', () => {
    const select = fixture.debugElement.query(By.css('select'));
    select.triggerEventHandler('ngModelChange', 20);
    expect(host.lastPageSize).toBe(20);
  });
});
