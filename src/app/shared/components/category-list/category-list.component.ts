import { Component, inject, input, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SectionTitleComponent } from '../section-title/section-title.component';
import { CategoriesService } from '../../services/categories/categories.service';
import { ICategory } from '../../../core/models/icategory.interface';

/** Loads all categories and shows them as a grid of cards. */
@Component({
  selector: 'app-category-list',
  imports: [RouterLink, SectionTitleComponent],
  templateUrl: './category-list.component.html',
})
export class CategoryListComponent implements OnInit {
  private readonly categoriesService = inject(CategoriesService);

  /**
   * compact: home section (title + "View All Categories" link + small round images)
   * detailed: all categories page (big square images, no header: the page adds its own title)
   */
  variant = input<'compact' | 'detailed'>('compact');

  categories = signal<ICategory[]>([]);
  isLoading = signal(true);
  hasError = signal(false);

  readonly skeletons = Array.from({ length: 6 }, (_, i) => i);

  ngOnInit(): void {
    this.categoriesService.getAllCategories().subscribe({
      next: (response) => {
        this.categories.set(response.data);
        this.isLoading.set(false);
      },
      error: () => {
        this.hasError.set(true);
        this.isLoading.set(false);
      },
    });
  }
}