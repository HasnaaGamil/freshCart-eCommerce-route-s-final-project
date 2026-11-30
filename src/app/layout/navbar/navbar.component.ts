import { Component, ElementRef, HostListener, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { WishlistService } from '../../core/services/wishlist/wishlist.service';
import { CartService } from '../../core/services/cart/cart.service';
import { AuthService } from '../../core/services/auth/auth.service';
// adjust this path to where your CategoriesService lives
import { CategoriesService } from '../../shared/services/categories/categories.service';
import { ICategory } from '../../core/models/icategory.interface';

/** The only categories shown in the navbar dropdown, in this order (matched by name) */
const NAVBAR_CATEGORIES = ['Electronics', "Women's Fashion", "Men's Fashion", 'Beauty & Health'];

const normalize = (text: string) => text.toLowerCase().replace(/[’‘]/g, "'").trim();

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html',
  host: { class: 'contents' },
})
export class NavbarComponent {
  private host = inject(ElementRef<HTMLElement>);
  private readonly categoriesService = inject(CategoriesService);
  protected readonly cart = inject(CartService);
  protected readonly wishlist = inject(WishlistService);

  protected readonly auth = inject(AuthService);
  isLoggedIn = this.auth.isLoggedIn;

  mobileOpen = signal(false);
  accountOpen = signal(false);
  categoriesOpen = signal(false);

  // Only the categories listed in NAVBAR_CATEGORIES, taken from the API so each one has its real id.
  // Each one links to /shop?category=<id>
  categories = toSignal(
    this.categoriesService.getAllCategories().pipe(
      map((res) =>
        NAVBAR_CATEGORIES.map((name) => res.data.find((c) => normalize(c.name) === normalize(name))).filter(
          (c): c is ICategory => !!c,
        ),
      ),
      catchError(() => of([] as ICategory[])),
    ),
    { initialValue: [] as ICategory[] },
  );

  logout() {
    this.auth.logout();
    this.closeAll();
  }

  toggleMobile() {
    this.mobileOpen.update((v) => !v);
  }

  toggleCategories() {
    this.categoriesOpen.update((v) => !v);
  }

  closeAll() {
    this.mobileOpen.set(false);
    this.categoriesOpen.set(false);
    this.accountOpen.set(false);
  }

  toggleAccount() {
    this.accountOpen.update((v) => !v);
  }

  // Close the dropdown when clicking outside the navbar
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const target = event.target as Element;
    if (!this.host.nativeElement.contains(target)) {
      this.categoriesOpen.set(false);
    }
    // Clicking anywhere outside the account menu closes it
    if (!target.closest?.('[data-account-menu]')) {
      this.accountOpen.set(false);
    }
  }

  @HostListener('document:keydown.escape')
  onEscape() {
    this.closeAll();
  }
}