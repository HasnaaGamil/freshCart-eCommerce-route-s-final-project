import { afterNextRender, Component, DestroyRef, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

interface HeroSlide {
  title: string;
  subtitle: string;
  primary: { label: string; link: string; color: string };
  secondary: { label: string; link: string };
}

const AUTOPLAY_MS = 5000;
const SWIPE_THRESHOLD = 50;

@Component({
  selector: 'app-hero-slider',
  imports: [RouterLink],
  templateUrl: './hero-slider.component.html',
})
export class HeroSliderComponent {
  private readonly destroyRef = inject(DestroyRef);

  // edit text and links here
  readonly slides: HeroSlide[] = [
    {
      title: 'Fresh Products Delivered to your Door',
      subtitle: 'Get 20% off your first order',
      primary: { label: 'Shop Now', link: '/shop', color: 'text-green-600' },
      secondary: { label: 'View Deals', link: '/not-found' },
    },
    {
      title: 'Premium Quality Guaranteed',
      subtitle: 'Fresh from farm to your table',
      primary: { label: 'Shop Now', link: '/shop', color: 'text-blue-600' },
      secondary: { label: 'Learn More', link: '/not-found' },
    },
    {
      title: 'Fast & Free Delivery',
      subtitle: 'Same day delivery available',
      primary: { label: 'Order Now', link: '/shop', color: 'text-purple-600' },
      secondary: { label: 'Delivery Info', link: '/not-found' },
    },
  ];

  readonly current = signal(0);
  readonly paused = signal(false);

  private timer?: ReturnType<typeof setInterval>;
  private ready = false;
  private startX: number | null = null;

  constructor() {
    // browser only: a timer started during server rendering would keep the page from finishing
    afterNextRender(() => {
      this.ready = true;
      this.startAutoplay();
    });
    this.destroyRef.onDestroy(() => this.stopAutoplay());
  }

  next() {
    this.goTo(this.current() + 1);
  }

  prev() {
    this.goTo(this.current() - 1);
  }

  goTo(index: number) {
    const total = this.slides.length;
    this.current.set((index + total) % total);
    this.startAutoplay(); // restart so a manual change isn't followed by an instant auto change
  }

  /* ---------- swipe ---------- */
  onPointerDown(event: PointerEvent) {
    this.startX = event.clientX;
  }

  onPointerUp(event: PointerEvent) {
    if (this.startX === null) return;
    const delta = event.clientX - this.startX;
    this.startX = null;
    if (Math.abs(delta) < SWIPE_THRESHOLD) return;
    delta < 0 ? this.next() : this.prev();
  }

  onPointerCancel() {
    this.startX = null;
  }

  /* ---------- autoplay ---------- */
  private startAutoplay() {
    this.stopAutoplay();
    if (!this.ready || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    this.timer = setInterval(() => {
      if (!this.paused()) this.current.update((i) => (i + 1) % this.slides.length);
    }, AUTOPLAY_MS);
  }

  private stopAutoplay() {
    clearInterval(this.timer);
  }
}