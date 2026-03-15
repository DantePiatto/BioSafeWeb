import { Component, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SideBarComponent } from '@shared/components/side-bar/side-bar';
import { TopbarComponent } from '@shared/components/topbar/topbar';
import { NavItem } from '@core/interfaces/nav-item.interface';
import { GetMenusUtils } from '@shared/utils/menu.utils';
import { ToastComponent } from '@shared/components/toast/toast';
import { Store } from '@ngrx/store';
import { selectRoleId } from '@core/state';
import { RolEnum } from '@core/enums/rol-enum';

@Component({
  selector: 'app-main-layout',
  imports: [
    RouterOutlet, SideBarComponent, TopbarComponent, ToastComponent
  ],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.scss'
})
export class MainLayoutComponent implements OnInit {
  private store = inject(Store);
  readonly roleId = this.store.selectSignal(selectRoleId);
  collapsed = false;

  menus: NavItem[] = [];

  toggleSidebar() {
    this.collapsed = !this.collapsed;
  }

  ngOnInit(): void {
    const role = Number(this.roleId());
    this.menus = GetMenusUtils.filter(
      menu => !menu.roles || menu.roles.includes(role as RolEnum)
    );
  }
}
