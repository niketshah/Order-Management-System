import { Component } from '@angular/core';

@Component({
  standalone: true,
  selector: 'app-footer',
  template: `<div class="layout-footer">
    <a href="https://accomation.io" target="_blank" rel="noopener noreferrer" class="text-primary font-bold hover:underline">© Accomation</a>
  </div>`
})
export class AppFooter {}
