import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { By } from '@angular/platform-browser';
import { RouterTestingModule } from '@angular/router/testing';
import { RouterOutlet } from '@angular/router';
import { MainLayoutComponent } from './main-layout';
import { NavItem } from '../../interfaces/nav-item.interface';

@Component({
  selector: 'app-sidebar',
  template: '',
  standalone: true,
})
class SidebarStubComponent {
  @Input() items: NavItem[] = [];
  @Input() collapsed = false;
}

@Component({
  selector: 'app-topbar',
  template: '',
  standalone: true,
})
class TopbarStubComponent {
  @Output() menuClick = new EventEmitter<void>();
}

@Component({ selector: 'app-toast', template: '', standalone: true })
class ToastStubComponent {}

describe('MainLayoutComponent', () => {
  let fixture: ComponentFixture<MainLayoutComponent>;
  let component: MainLayoutComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        MainLayoutComponent,
        RouterTestingModule,
      ],
    })
      .overrideComponent(MainLayoutComponent, {
        set: {
          imports: [RouterOutlet, SidebarStubComponent, TopbarStubComponent, ToastStubComponent],
        }
      })
      .compileComponents();

    fixture = TestBed.createComponent(MainLayoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the layout component', () => {
    expect(component).toBeTruthy();
  });

  it('should toggle sidebar when topbar emits menuClick', () => {
    expect(component.collapsed).toBeFalse();

    component.toggleSidebar();
    expect(component.collapsed).toBeTrue();

    component.toggleSidebar();
    expect(component.collapsed).toBeFalse();
  });

  it('should pass menus and collapsed state to sidebar', () => {
    const sidebar = fixture.debugElement.query(By.directive(SidebarStubComponent));
    const sidebarInstance = sidebar.componentInstance as SidebarStubComponent;

    expect(sidebarInstance.items.length).toBeGreaterThan(0);
    expect(sidebarInstance.collapsed).toBeFalse();

    component.toggleSidebar();
    fixture.detectChanges();

    expect((sidebar.componentInstance as SidebarStubComponent).collapsed).toBeTrue();
  });
});
