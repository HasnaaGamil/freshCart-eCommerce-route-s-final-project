import { Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-newsletter-app',
  imports: [ReactiveFormsModule],
  templateUrl: './newsletter-app.component.html',
})
export class NewsletterAppComponent {
  email = new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] });
  subscribed = signal(false);

  perks = [
    { icon: 'fa-leaf', label: 'Fresh Picks Weekly' },
    { icon: 'fa-truck', label: 'Free Delivery Codes' },
    { icon: 'fa-tag', label: 'Members-Only Deals' },
  ];

  stores = [
    { icon: 'fa-brands fa-apple', small: 'Download on', name: 'App Store', url: '#' },
    { icon: 'fa-brands fa-google-play', small: 'Get it on', name: 'Google Play', url: '#' },
  ];

  subscribe() {
    if (this.email.invalid) {
      this.email.markAsTouched();
      return;
    }
    // TODO: send this.email.value to your newsletter API
    this.subscribed.set(true);
    this.email.reset();
  }
}