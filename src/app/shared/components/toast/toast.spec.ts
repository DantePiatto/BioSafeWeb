import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ToastComponent } from './toast';
import { ToastService } from '../../../core/services/toast.service';
import { Toast } from '../../../core/models/toast.model';

describe('ToastComponent', () => {
  let component: ToastComponent;
  let fixture: ComponentFixture<ToastComponent>;
  let serviceSpy: jasmine.SpyObj<ToastService>;

  beforeEach(async () => {
    serviceSpy = jasmine.createSpyObj<ToastService>('ToastService', ['remove'], { toasts$: of([]) });

    await TestBed.configureTestingModule({
      imports: [ToastComponent],
      providers: [
        { provide: ToastService, useValue: serviceSpy },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ToastComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should return classes for container based on toast type', () => {
    expect(component.containerClass('success')).toEqual(['bg-green-50', 'border-green-300']);
    expect(component.containerClass('error')).toEqual(['bg-red-50', 'border-red-300']);
    expect(component.containerClass('info')).toEqual(['bg-blue-50', 'border-blue-300']);
    expect(component.containerClass('warning')).toEqual(['bg-yellow-50', 'border-yellow-300']);
    expect(component.containerClass('random' as Toast['type'])).toEqual(['bg-gray-50', 'border-gray-300']);
  });

  it('should return classes for icon circle based on toast type', () => {
    expect(component.iconCircleClass('success')).toEqual(['bg-green-600']);
    expect(component.iconCircleClass('error')).toEqual(['bg-red-600']);
    expect(component.iconCircleClass('info')).toEqual(['bg-blue-600']);
    expect(component.iconCircleClass('warning')).toEqual(['bg-yellow-500', 'text-black']);
    expect(component.iconCircleClass('random' as Toast['type'])).toEqual(['bg-gray-600']);
  });

  it('should track toast by id', () => {
    const toast: Toast = { id: '1', message: 'Hola', title: 'Demo', type: 'info' };
    expect(component.trackById(0, toast)).toBe('1');
  });
});
