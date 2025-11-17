import { Component, inject, Renderer2, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { filter, Subscription } from 'rxjs';
import { AppTopbar } from './app.topbar';
import { AppSidebar } from './app.sidebar';
import { AppFooter } from './app.footer';
import { LayoutService } from '../service/layout.service';
import { Store } from '@ngrx/store';
import { CompanyDialogComponent } from '../../accomation/components/common/company-dialog/company-dialog.component';
import { LocalStorageService } from '../../shared/services/localstorage.service';
import { loadAdminPermissions } from '../../state/permission/permission.action';
import { ChatBotComponent } from '../../accomation/components/chat-bot/chat-bot.component';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, AppTopbar, AppSidebar, RouterModule, CompanyDialogComponent, ChatBotComponent],
  template: `<div class="layout-wrapper" [ngClass]="containerClass">
      <app-topbar></app-topbar>
      <app-sidebar></app-sidebar>
      <div class="layout-main-container">
        <div class="layout-main">
          <app-chat-bot class="chatBotMain" />
          <router-outlet></router-outlet>
        </div>
      </div>
      <div class="layout-mask animate-fadein"></div>
    </div>

    <app-company-dialog></app-company-dialog> `,
  styles: [
    `
      .chatBotMain {
        position: absolute;
        right: 0px;
        top: 55%;
        padding: 0px;
      }
    `
  ]
})
export class AppAdminLayout {
  overlayMenuOpenSubscription: Subscription;

  menuOutsideClickListener: any;

  @ViewChild(AppSidebar) appSidebar!: AppSidebar;

  @ViewChild(AppTopbar) appTopBar!: AppTopbar;
  _store = inject(Store);
  _layoutService = inject(LayoutService);
  _renderer = inject(Renderer2);
  _router = inject(Router);
  _localStorageService = inject(LocalStorageService);
  constructor() {
    this.overlayMenuOpenSubscription = this._layoutService.overlayOpen$.subscribe(() => {
      if (!this.menuOutsideClickListener) {
        this.menuOutsideClickListener = this._renderer.listen('document', 'click', (event) => {
          if (this.isOutsideClicked(event)) {
            this.hideMenu();
          }
        });
      }

      if (this._layoutService.layoutState().staticMenuMobileActive) {
        this.blockBodyScroll();
      }
    });

    this._router.events.pipe(filter((event) => event instanceof NavigationEnd)).subscribe(() => {
      this.hideMenu();
    });
  }

  ngOnInit() {
    this._store.dispatch(loadAdminPermissions());
  }

  isOutsideClicked(event: MouseEvent) {
    const sidebarEl = document.querySelector('.layout-sidebar');
    const topbarEl = document.querySelector('.layout-menu-button');
    const eventTarget = event.target as Node;

    return !(sidebarEl?.isSameNode(eventTarget) || sidebarEl?.contains(eventTarget) || topbarEl?.isSameNode(eventTarget) || topbarEl?.contains(eventTarget));
  }

  hideMenu() {
    this._layoutService.layoutState.update((prev) => ({ ...prev, overlayMenuActive: false, staticMenuMobileActive: false, menuHoverActive: false }));
    if (this.menuOutsideClickListener) {
      this.menuOutsideClickListener();
      this.menuOutsideClickListener = null;
    }
    this.unblockBodyScroll();
  }

  blockBodyScroll(): void {
    if (document.body.classList) {
      document.body.classList.add('blocked-scroll');
    } else {
      document.body.className += ' blocked-scroll';
    }
  }

  unblockBodyScroll(): void {
    if (document.body.classList) {
      document.body.classList.remove('blocked-scroll');
    } else {
      document.body.className = document.body.className.replace(new RegExp('(^|\\b)' + 'blocked-scroll'.split(' ').join('|') + '(\\b|$)', 'gi'), ' ');
    }
  }

  get containerClass() {
    return {
      'layout-overlay': this._layoutService.layoutConfig().menuMode === 'overlay',
      'layout-static': this._layoutService.layoutConfig().menuMode === 'static',
      'layout-static-inactive': this._layoutService.layoutState().staticMenuDesktopInactive && this._layoutService.layoutConfig().menuMode === 'static',
      'layout-overlay-active': this._layoutService.layoutState().overlayMenuActive,
      'layout-mobile-active': this._layoutService.layoutState().staticMenuMobileActive
    };
  }

  ngOnDestroy() {
    if (this.overlayMenuOpenSubscription) {
      this.overlayMenuOpenSubscription.unsubscribe();
    }

    if (this.menuOutsideClickListener) {
      this.menuOutsideClickListener();
    }
  }
}
