import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

interface PromoBanner {
  badge: string;
  title: string;
  description: string;
  discount: string;
  code: string;
  buttonLabel: string;
  link: string;
  /** Full Tailwind classes (kept static so Tailwind can detect them) */
  gradient: string;
  buttonText: string;
}

@Component({
  selector: 'app-promo-banners',
  imports: [RouterLink],
  templateUrl: './promo-banners.component.html',
})
export class PromoBannersComponent {
  banners: PromoBanner[] = [
    {
      badge: '🔥 Deal of the Day',
      title: 'Fresh Organic Fruits',
      description: 'Get up to 40% off on selected organic fruits',
      discount: '40% OFF',
      code: 'ORGANIC40',
      buttonLabel: 'Shop Now',
      link: '/shop',
      gradient: 'from-emerald-500 to-emerald-700',
      buttonText: 'text-green-700',
    },
    {
      badge: '✨ New Arrivals',
      title: 'Exotic Vegetables',
      description: 'Discover our latest collection of premium vegetables',
      discount: '25% OFF',
      code: 'FRESH25',
      buttonLabel: 'Explore Now',
      link: '/shop',
      gradient: 'from-orange-500 to-rose-500',
      buttonText: 'text-orange-600',
    },
  ];
}