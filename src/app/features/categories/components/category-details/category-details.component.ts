import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, forkJoin, map, of, switchMap, tap } from 'rxjs';
import { ICategory, ISubcategory } from '../../../../core/models/icategory.interface';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { CategoriesService } from '../../../../shared/services/categories/categories.service';

@Component({
  selector: 'app-category-details',
  imports: [PageHeaderComponent, RouterLink],
  templateUrl: './category-details.component.html',
})
export class CategoryDetailsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly categoriesService = inject(CategoriesService);
  private readonly destroyRef = inject(DestroyRef);

  category = signal<ICategory | null>(null);
  subcategories = signal<ISubcategory[]>([]);
  isLoading = signal(true);
  hasError = signal(false);

  readonly skeletons = Array.from({ length: 8 }, (_, i) => i);

  ngOnInit(): void {
    // Re-runs if the :id param changes while the page stays open
    this.route.paramMap
      .pipe(
        map((params) => params.get('id') ?? ''),
        tap(() => {
          this.isLoading.set(true);
          this.hasError.set(false);
        }),
        switchMap((id) =>
          forkJoin({
            category: this.categoriesService.getSpecificCategory(id),
            subcategories: this.categoriesService.getSubcategories(id),
          }).pipe(catchError(() => of(null))),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((result) => {
        
        if (result) {
          this.category.set(result.category.data);
          this.subcategories.set(result.subcategories.data);
        } else {
          this.hasError.set(true);
        }
        this.isLoading.set(false);
      });
  }
}