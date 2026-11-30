import { DOCUMENT, Location } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  templateUrl: './not-found.component.html',
  styles: `
    @keyframes float {
      0%, 100% { transform: translateY(0) rotate(0deg); }
      50% { transform: translateY(-14px) rotate(8deg); }
    }
    .float { animation: float 6s ease-in-out infinite; }

    @keyframes blink {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.4; transform: scale(0.75); }
    }
    .blink { animation: blink 1.6s ease-in-out infinite; }

    @media (prefers-reduced-motion: reduce) {
      .float, .blink { animation: none; }
    }
  `,
})
export class NotFoundComponent {
  private readonly location = inject(Location);
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);

  // floating decoration around the page
  readonly decor = [
    { icon: 'fa-apple-whole', pos: 'left-[6%] top-[12%]', size: 'text-4xl', delay: '0s' },
    { icon: 'fa-carrot', pos: 'right-[10%] top-[22%]', size: 'text-4xl', delay: '1.2s' },
    { icon: 'fa-carrot', pos: 'right-[5%] top-[46%]', size: 'text-2xl', delay: '2.4s' },
    { icon: 'fa-apple-whole', pos: 'left-[16%] top-[60%]', size: 'text-2xl', delay: '0.8s' },
    { icon: 'fa-lemon', pos: 'left-[9%] top-[82%]', size: 'text-4xl', delay: '1.8s' },
    { icon: 'fa-seedling', pos: 'right-[16%] bottom-[4%]', size: 'text-4xl', delay: '3s' },
  ];

  // change the links to match your routes
  readonly destinations = [
    { label: 'Shop', link: '/shop', icon: 'fa-store' },
    { label: 'Categories', link: '/categories', icon: 'fa-layer-group' },
    { label: 'Brands', link: '/brands', icon: 'fa-tags' },
    { label: 'Cart', link: '/cart', icon: 'fa-cart-shopping' },
  ];

  /** Back in history, or home when the page was opened directly (nothing to go back to). */
  goBack() {
    if ((this.document.defaultView?.history.length ?? 0) > 1) {
      this.location.back();
    } else {
      this.router.navigateByUrl('/');
    }
  }
}