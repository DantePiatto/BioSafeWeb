import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RouterTestingModule } from '@angular/router/testing';
import { NavItem } from '../../../core/interfaces/nav-item.interface';
import { SideBarComponent } from './side-bar';

describe('SideBarComponent', () => {
  let component: SideBarComponent;
  let fixture: ComponentFixture<SideBarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SideBarComponent, RouterTestingModule]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SideBarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create component with default values', () => {
    expect(component).toBeTruthy();
    expect(component.collapsed).toBeFalse();
    expect(component.items).toEqual([]);
  });

  it('should render items passed as input', () => {
    const items: NavItem[] = [
      { label: 'Inicio', icon: 'fa-home', link: '/home', exact: true },
      { label: 'Negocios', icon: 'fa-store', link: '/negocios', exact: false },
    ];

    component.items = items;
    component.collapsed = false;
    fixture.detectChanges();

    const labels = fixture.debugElement
      .queryAll(By.css('nav a span'))
      .map(el => (el.nativeElement as HTMLElement).textContent?.trim());

    expect(labels).toEqual(['Inicio', 'Negocios']);
  });

  it('should emit toggle when triggered', () => {
    spyOn(component.toggle, 'emit');

    component.toggle.emit();

    expect(component.toggle.emit).toHaveBeenCalled();
  });
});
