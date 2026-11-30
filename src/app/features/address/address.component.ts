import { HttpErrorResponse } from '@angular/common/http';
import { Component, HostListener, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import { AddressesService } from '../../core/services/address/address.service';
import { IAddress } from '../../core/models/address.interface';

@Component({
  selector: 'app-address',
  imports: [ReactiveFormsModule],
  templateUrl: './address.component.html',
})
export class AddressComponent implements OnInit {
  private readonly addressesService = inject(AddressesService);

  addresses = signal<IAddress[]>([]);
  isLoading = signal(true);
  hasError = signal(false);

  modalOpen = signal(false);
  isSaving = signal(false);
  formError = signal('');
  deletingId = signal<string | null>(null);

  readonly form = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    details: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(5)] }),
    phone: new FormControl('',{
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/^01[0125][0-9]{8}$/)],
    }),
    city: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });

  ngOnInit(): void {
    this.addressesService.getAll().subscribe({
      next: (res) => {
        this.addresses.set(res.data);
        this.isLoading.set(false);
      },
      error: () => {
        this.hasError.set(true);
        this.isLoading.set(false);
      },
    });
  }

  openModal() {
    this.form.reset();
    this.formError.set('');
    this.modalOpen.set(true);
    // move the cursor to the first field once the dialog is on screen
    setTimeout(() => document.getElementById('address-name')?.focus());
  }

  @HostListener('document:keydown.escape')
  closeModal() {
    if (!this.isSaving()) this.modalOpen.set(false);
  }

  showError(name: 'name' | 'details' | 'phone' | 'city'): boolean {
    const control = this.form.controls[name];
    return control.invalid && control.touched;
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);
    this.formError.set('');

    this.addressesService.add(this.form.getRawValue()).subscribe({
      next: (res) => {
        this.addresses.set(res.data); // the API returns the full updated list
        this.isSaving.set(false);
        this.modalOpen.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.formError.set(err.error?.message ?? 'Something went wrong. Please try again.');
        this.isSaving.set(false);
      },
    });
  }

  remove(address: IAddress) {
    if (!confirm(`Delete "${address.name}"?`)) return;

    this.deletingId.set(address._id);
    this.addressesService.remove(address._id).subscribe({
      next: (res) => {
        this.addresses.set(res.data);
        this.deletingId.set(null);
      },
      error: () => this.deletingId.set(null),
    });
  }
}