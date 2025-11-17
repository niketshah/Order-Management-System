import { Component, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { MenuItem } from 'primeng/api';
import { AppMenuitem } from './app.menuitem';
import { LayoutSidebarService } from '../service/layout-sidebar.service';
import { Store } from '@ngrx/store';
import { selectPermissions } from '../../state/permission/permission.selector';
import { IPermissionStore } from '../../shared/models/permission.model';
import { AdminCommonService } from '../../super-admin/services/admin-common.service';
import { LocalStorageService } from '../../shared/services/localstorage.service';
import { EUserModuleName } from '../../shared/models/common.model';
import { CommonConstant } from '../../shared/constant/common.constant';

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [AppMenuitem, RouterModule],
  template: `<ul class="layout-menu">
    <ng-container>
      @for (item of filteredMenuItems; track item.id; let i = $index) {
        @if (!item.separator) {
          <li app-menuitem [item]="item" [index]="i" [root]="true"></li>
        } @else {
          <li class="menu-separator"></li>
        }
      }
    </ng-container>
  </ul> `
})
export class AppMenu {
  filteredMenuItems: MenuItem[] = [];
  private readonly layoutSidebarService = inject(LayoutSidebarService);
  private readonly store = inject(Store);
  private readonly adminCommonService = inject(AdminCommonService);
  private readonly _localStorageService = inject(LocalStorageService);

  ngOnInit() {
    this.store.select(selectPermissions).subscribe((permissions) => {
      this.checkPermissions(permissions);
    });
  }

  checkPermissions(permission: IPermissionStore) {
    const appName = this._localStorageService.getAppName();
    switch (appName) {
      case CommonConstant.APP_NAME.PUBLIC_ORDER_APPROVAL:
        {
          const sidebarData = this.layoutSidebarService.publicMenuConfig;
          const filteredMenus = sidebarData
            ?.map((menuItem) => {
              if (menuItem.items?.length) {
                const subItems = menuItem.items.filter((subMenuItem) => permission.modules.includes(subMenuItem['permission']));
                if (subItems.length) {
                  return { ...menuItem, items: [...subItems] };
                }
              }
              return menuItem['permission'] ? (permission.modules.includes(menuItem['permission']) ? { ...menuItem } : null) : { ...menuItem };
            })
            .filter((item): item is MenuItem => item !== null);
          this.filteredMenuItems = [{ items: filteredMenus }];
        }
        break;
      default:
        {
          if (!this.adminCommonService.isSuperAdmin() && permission?.modules?.length) {
            let sidebarData = this.layoutSidebarService.menuConfig;

            if (!this._localStorageService.isSapOrganization() && sidebarData?.[0]?.items) {
              sidebarData[0].items = sidebarData[0].items?.filter((x) => x.label !== EUserModuleName.MASTER_MAPPING);
            }
            const filteredMenus = sidebarData[0].items
              ?.map((menuItem) => {
                if (menuItem.items?.length) {
                  const subItems = menuItem.items.filter((subMenuItem) => permission.modules.includes(subMenuItem['permission']));
                  if (subItems.length) {
                    return { ...menuItem, items: [...subItems] };
                  }
                }
                return permission.modules.includes(menuItem['permission']) ? { ...menuItem } : null;
              })
              .filter((item): item is MenuItem => item !== null);
            this.filteredMenuItems = [{ items: filteredMenus }];
          } else if (this.adminCommonService.isSuperAdmin()) {
            // this.filteredMenuItems = [{ items: this.layoutSidebarService.adminMenuConfig }];
            const sidebarData = this.layoutSidebarService.adminMenuConfig;
            const filteredMenus = sidebarData
              ?.map((menuItem) => {
                if (menuItem.items?.length) {
                  const subItems = menuItem.items.filter((subMenuItem) => permission.modules.includes(subMenuItem['permission']));
                  if (subItems.length) {
                    return { ...menuItem, items: [...subItems] };
                  }
                }
                return permission.modules.includes(menuItem['permission']) ? { ...menuItem } : null;
              })
              .filter((item): item is MenuItem => item !== null);
            this.filteredMenuItems = [{ items: filteredMenus }];
          } else {
            this.filteredMenuItems = [{ items: [] }];
          }
        }
        break;
    }
  }
}
