import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { BrandsService } from '../../shared/services/brands/brands.service';
import { IBrand } from '../../core/models/ibrand.interface';

@Component({
  selector: 'app-brands',
  imports: [PageHeaderComponent, RouterLink],
  templateUrl: './brands.component.html',
})
export class BrandsComponent implements OnInit {
  private readonly brandsService = inject(BrandsService);

  brands = signal<IBrand[]>([]);
  isLoading = signal(true);
  hasError = signal(false);

  readonly skeletons = Array.from({ length: 12 }, (_, i) => i);

  ngOnInit(): void {
    this.brandsService.getAllBrands().subscribe({
      next: (response) => {
        this.brands.set(response.data);
        this.isLoading.set(false);
      },
      error: () => {
        this.hasError.set(true);
        this.isLoading.set(false);
      },
    });
  }
}