import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';

export type PageHeaderTheme = 'green' | 'purple' | 'blue' | 'orange';

export interface BreadcrumbItem {
  label: string;
  link: string;
}

/** Full Tailwind classes (kept static so Tailwind can detect them) */
const THEMES: Record<PageHeaderTheme, string> = {
  green: 'from-green-600 to-green-400',
  purple: 'from-violet-600 to-purple-400',
  blue: 'from-blue-600 to-sky-400',
  orange: 'from-orange-500 to-amber-400',
};

/**
 * Gradient banner at the top of a page: breadcrumb + icon/image + title + subtitle.
 *
 *   <app-page-header crumb="All Products" title="All Products" icon="fa-box-open" />
 *
 *   <app-page-header
 *     [parents]="[{ label: 'Categories', link: '/categories' }]"
 *     crumb="Music" title="Music" [image]="category.image" />
 */
@Component({
  selector: 'app-page-header',
  imports: [RouterLink],
  templateUrl: './page-header.component.html',
})
export class PageHeaderComponent {
  /** Last item of the breadcrumb (current page): "Home / ...parents / {crumb}" */
  crumb = input.required<string>();
  /** Middle breadcrumb levels between Home and the current page */
  parents = input<BreadcrumbItem[]>([]);
  title = input.required<string>();
  subtitle = input('');
  /** Font Awesome solid icon name, e.g. "fa-box-open" (ignored when `image` is set) */
  icon = input('fa-box-open');
  /** Optional image URL shown in the icon box instead of the icon */
  image = input('');
  theme = input<PageHeaderTheme>('green');

  gradient = computed(() => THEMES[this.theme()]);
}