import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component'; // adjust path
import { ContactService } from '../../core/services/contact/contact.service';

interface InfoCard {
  icon: string;
  title: string;
  lines: string[];
  link?: { label: string; href: string };
}

@Component({
  selector: 'app-contact',
  imports: [ReactiveFormsModule, RouterLink, PageHeaderComponent],
  templateUrl: './contact.component.html',
})
export class ContactComponent {
  private readonly contactService = inject(ContactService);

  // edit your real details here
  readonly infoCards: InfoCard[] = [
    {
      icon: 'fa-phone',
      title: 'Phone',
      lines: ['Mon-Fri from 8am to 6pm'],
      link: { label: '+1 (800) 123-4567', href: 'tel:+18001234567' },
    },
    {
      icon: 'fa-envelope',
      title: 'Email',
      lines: ["We'll respond within 24 hours"],
      link: { label: 'support@freshcart.com', href: 'mailto:support@freshcart.com' },
    },
    {
      icon: 'fa-location-dot',
      title: 'Office',
      lines: ['123 Commerce Street', 'New York, NY 10001', 'United States'],
    },
    {
      icon: 'fa-clock',
      title: 'Business Hours',
      lines: ['Monday - Friday: 8am - 6pm', 'Saturday: 9am - 4pm', 'Sunday: Closed'],
    },
  ];

  readonly socials = [
    { label: 'Facebook', icon: 'fa-facebook-f', href: '#' },
    { label: 'Twitter', icon: 'fa-twitter', href: '#' },
    { label: 'Instagram', icon: 'fa-instagram', href: '#' },
    { label: 'LinkedIn', icon: 'fa-linkedin-in', href: '#' },
  ];

  readonly subjects = [
    'General Inquiry',
    'Order Support',
    'Shipping & Delivery',
    'Returns & Refunds',
    'Product Question',
    'Partnership',
    'Other',
  ];

  readonly form = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(2)] }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    subject: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    message: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(10)] }),
  });

  readonly isSending = signal(false);
  readonly result = signal<{ type: 'success' | 'error'; text: string } | null>(null);

  invalid(name: 'name' | 'email' | 'subject' | 'message'): boolean {
    const control = this.form.controls[name];
    return control.invalid && control.touched;
  }

  submit() {
    if (this.isSending()) return;

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSending.set(true);
    this.result.set(null);

    this.contactService.send(this.form.getRawValue()).subscribe({
      next: () => {
        this.isSending.set(false);
        this.form.reset();
        this.result.set({ type: 'success', text: "Thanks for reaching out! We'll get back to you within 24 hours." });
      },
      error: (err: HttpErrorResponse) => {
        this.isSending.set(false);
        this.result.set({
          type: 'error',
          text: err.error?.message ?? 'Something went wrong. Please try again or email us directly.',
        });
      },
    });
  }
}