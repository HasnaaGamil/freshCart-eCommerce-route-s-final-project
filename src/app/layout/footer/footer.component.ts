import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

interface FooterLink {
  label: string;
  path: string;
}

@Component({
  selector: 'app-footer',
  imports: [RouterLink],
  templateUrl: './footer.component.html',
})
export class FooterComponent {
  year = new Date().getFullYear();

  features = [
    { icon: 'fa-truck', title: 'Free Shipping', text: 'On orders over 500 EGP' },
    { icon: 'fa-rotate-right', title: 'Easy Returns', text: '14-day return policy' },
    { icon: 'fa-shield-halved', title: 'Secure Payment', text: '100% secure checkout' },
    { icon: 'fa-headset', title: '24/7 Support', text: 'Contact us anytime' },
  ];

  columns: { title: string; links: FooterLink[] }[] = [
    {
      title: 'Shop',
      links: [
        { label: 'All Products', path: '/shop' },
        { label: 'Categories', path: '/categories' },
        { label: 'Brands', path: '/brands' },
        { label: 'Electronics', path: '/categories/electronics' },
        { label: "Men's Fashion", path: '/categories/mens-fashion' },
        { label: "Women's Fashion", path: '/categories/womens-fashion' },
      ],
    },
    {
      title: 'Account',
      links: [
        { label: 'My Account', path: '/account' },
        { label: 'Order History', path: '/orders' },
        { label: 'Wishlist', path: '/wishlist' },
        { label: 'Shopping Cart', path: '/cart' },
        { label: 'Sign In', path: '/login' },
        { label: 'Create Account', path: '/register' },
      ],
    },
    {
      title: 'Support',
      links: [
        { label: 'Contact Us', path: '/contact' },
        { label: 'Help Center', path: '/help' },
        { label: 'Shipping Info', path: '/shipping' },
        { label: 'Returns & Refunds', path: '/returns' },
        { label: 'Track Order', path: '/track-order' },
      ],
    },
    {
      title: 'Legal',
      links: [
        { label: 'Privacy Policy', path: '/privacy' },
        { label: 'Terms of Service', path: '/terms' },
        { label: 'Cookie Policy', path: '/cookies' },
      ],
    },
  ];

  socials = [
    { label: 'Facebook', icon: 'fa-brands fa-facebook-f', url: '#' },
    { label: 'Twitter', icon: 'fa-brands fa-twitter', url: '#' },
    { label: 'Instagram', icon: 'fa-brands fa-instagram', url: '#' },
    { label: 'YouTube', icon: 'fa-brands fa-youtube', url: '#' },
  ];

  payments = ['Visa', 'Mastercard', 'PayPal'];
}