import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Alerta } from './alerta';

describe('Alerta', () => {
  let component: Alerta;
  let fixture: ComponentFixture<Alerta>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Alerta]
    }).compileComponents();

    fixture = TestBed.createComponent(Alerta);
    component = fixture.componentInstance;
    component.visible = true;
    component.ngOnChanges();
    fixture.detectChanges();
  });

  it('should create with default properties', () => {
    expect(component).toBeTruthy();
    expect(component.message).toBe('Ha ocurrido un error inesperado.');
    expect(component.type).toBe('error');
    expect(component.iconClass).toContain('fa-circle-xmark');
    expect(component.title).toBe('Error');
  });

  it('should update iconClass and styles when type changes', () => {
    component.type = 'success';
    component.ngOnChanges();
    fixture.detectChanges();

    expect(component.iconClass).toContain('fa-circle-check');
    expect(component.title).toBe('Exito');
    expect(component.extraBgClass).toBe('bg-green-100');

    const heading = fixture.debugElement.query(By.css('h3')).nativeElement as HTMLElement;
    expect(heading.textContent?.trim()).toBe('Exito');
  });

  it('should emit close when clicking close buttons', () => {
    spyOn(component.close, 'emit');

    const buttons = fixture.debugElement.queryAll(By.css('button'));
    buttons[0].triggerEventHandler('click');
    buttons[buttons.length - 1].triggerEventHandler('click');

    expect(component.close.emit).toHaveBeenCalledTimes(2);
  });

  it('should emit eliminar when aceptar button visible', () => {
    component.btnAceptarVisible = true;
    component.ngOnChanges();
    fixture.detectChanges();

    spyOn(component.eliminar, 'emit');

    const aceptarBtn = fixture.debugElement.queryAll(By.css('button'))
      .find(btn => (btn.nativeElement as HTMLButtonElement).textContent?.includes('Aceptar'));

    aceptarBtn?.triggerEventHandler('click');

    expect(component.eliminar.emit).toHaveBeenCalledTimes(1);
  });
});
