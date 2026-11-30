import { Component, computed, input, linkedSignal } from '@angular/core';

/** Big image + clickable thumbnails. */
@Component({
  selector: 'app-product-gallery',
  template: `
    <div class="flex h-full flex-col">
      <div class="aspect-[2/3] w-full overflow-hidden rounded-xl bg-slate-100">
        <img [src]="activeImage()" [alt]="alt()" class="h-full w-full object-contain" />
      </div>

      @if (images().length > 1) {
        <div class="mt-4 flex gap-3 overflow-x-auto pb-1" role="list">
          @for (img of images(); track img; let i = $index) {
            <button
              type="button"
              role="listitem"
              class="h-20 w-16 shrink-0 overflow-hidden rounded-md border-2 bg-slate-100 transition"
              [class]="i === activeIndex() ? 'border-green-600' : 'border-transparent hover:border-slate-300'"
              [attr.aria-label]="'Show image ' + (i + 1)"
              [attr.aria-current]="i === activeIndex()"
              (click)="activeIndex.set(i)"
            >
              <img [src]="img" alt="" loading="lazy" class="h-full w-full object-cover" />
            </button>
          }
        </div>
      }
    </div>
  `,
})
export class ProductGalleryComponent {
  images = input.required<string[]>();
  alt = input('');

  // Goes back to the first image whenever the image list changes
  activeIndex = linkedSignal({ source: this.images, computation: () => 0 });
  activeImage = computed(() => this.images()[this.activeIndex()] ?? '');
}