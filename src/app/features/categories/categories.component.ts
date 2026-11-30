import { Component } from '@angular/core';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { CategoryListComponent } from '../../shared/components/category-list/category-list.component';

@Component({
  imports: [PageHeaderComponent, CategoryListComponent],
  selector: 'app-categories',
  styleUrl: './categories.component.css',
  templateUrl: './categories.component.html',
})
export class CategoriesComponent {}
