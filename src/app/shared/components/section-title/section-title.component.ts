import { Component, input } from '@angular/core';

/**
 * Reusable section heading: green accent bar + dark title + green highlighted word(s).
 *
 * Usage:
 *   <app-section-title title="Shop By" highlight="Category" />
 *
 *   <app-section-title title="Featured" highlight="Products">
 *     <a routerLink="/shop" class="...">View All</a>
 *   </app-section-title>
 */
@Component({
  selector: 'app-section-title',
  template: `
    <div class="mb-6 flex items-center justify-between gap-4 mx-6">
      <div class="flex items-center gap-3">
        <span
          class="h-8 w-1.5 shrink-0 rounded-full bg-gradient-to-b from-green-500 to-green-700 sm:h-9"
          aria-hidden="true"
        ></span>

        <h2 class="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {{ title() }} @if (highlight()) {<span class="text-green-600">{{ highlight() }}</span>}
        </h2>
      </div>

      <!-- Optional right-side content (e.g. "View All" link) -->
      <ng-content />
    </div>
  `,
})
export class SectionTitleComponent {
  /** Dark part of the heading, e.g. "Shop By" */
  title = input.required<string>();

  /** Green part of the heading, e.g. "Category" */
  highlight = input<string>('');
}