import { Component } from '@angular/core';

interface Highlight {
  icon: string;
  title: string;
  text: string;
  /** Full Tailwind classes (kept static so Tailwind can detect them) */
  iconClasses: string;
}

@Component({
  selector: 'app-service-highlights',
  templateUrl: './service-highlights.component.html',
})
export class ServiceHighlightsComponent {
  highlights: Highlight[] = [
    {
      icon: 'fa-truck',
      title: 'Free Shipping',
      text: 'On orders over 500 EGP',
      iconClasses: 'bg-blue-50 text-blue-500',
    },
    {
      icon: 'fa-shield-halved',
      title: 'Secure Payment',
      text: '100% secure transactions',
      iconClasses: 'bg-emerald-50 text-emerald-500',
    },
    {
      icon: 'fa-rotate-right',
      title: 'Easy Returns',
      text: '14-day return policy',
      iconClasses: 'bg-orange-50 text-orange-500',
    },
    {
      icon: 'fa-headset',
      title: '24/7 Support',
      text: 'Dedicated support team',
      iconClasses: 'bg-purple-50 text-purple-500',
    },
  ];
}