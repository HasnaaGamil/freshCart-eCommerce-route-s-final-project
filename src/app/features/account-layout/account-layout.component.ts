import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component'; // adjust path/name

@Component({
  selector: 'app-account-layout',
  imports: [RouterLink, RouterLinkActive, RouterOutlet, PageHeaderComponent],
  templateUrl: './account-layout.component.html',
})
export class AccountLayoutComponent {
  readonly links = [
    { path: 'addresses', label: 'My Addresses', icon: 'fa-location-dot' },
    { path: 'settings', label: 'Settings', icon: 'fa-gear' },
  ];
}