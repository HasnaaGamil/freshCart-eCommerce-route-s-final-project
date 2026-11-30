import { Routes } from '@angular/router';
import { CategoryDetailsComponent } from './features/categories/components/category-details/category-details.component';
import { ProductDetailsComponent } from './features/product-details/product-details.component';
import { authGuard } from './core/auth/guards/auth-guard';
import { guestGuard } from './core/auth/guards/guest-guard';
import { RenderMode } from '@angular/ssr';

export const routes: Routes = [
    {path:'',redirectTo:'home',pathMatch:'full'},
    {path:'home',loadComponent:()=>import('./features/home/home.component').then(m=>m.HomeComponent),title:'Freshcart|Home'},
    {path:'brands',loadComponent:()=>import('./features/brands/brands.component').then(m=>m.BrandsComponent),title:'Freshcart|Brands'},
    {path:'cart',loadComponent:()=>import('./features/cart/cart.component').then(m=>m.CartComponent),title:'Freshcart|Cart'},
    {path:'categories',loadComponent:()=>import('./features/categories/categories.component').then(m=>m.CategoriesComponent),title:'Freshcart|Categories'},
    {
        path: 'checkout',
        canActivate: [authGuard],
        loadComponent: () => import('./features/checkout/checkout.component').then(m => m.CheckoutComponent),
        title: 'Freshcart | Checkout',
    },    
    {path:'change-password',canActivate:[authGuard],loadComponent:()=>import('./features/change-password/change-password.component').then(m=>m.ChangePasswordComponent),title:'Freshcart|Change password'},
    {path:'forget-password',canActivate:[guestGuard],loadComponent:()=>import('./features/forget-password/forget-password.component').then(m=>m.ForgetPasswordComponent),title:'Freshcart|Forget password'},
    {path:'login',canActivate:[guestGuard],loadComponent:()=>import('./features/login/login.component').then(m=>m.LoginComponent),title:'Freshcart|login'},
    {path:'register',canActivate:[guestGuard],loadComponent:()=>import('./features/register/register.component').then(m=>m.RegisterComponent),title:'Freshcart|register'},
    {path:'shop',loadComponent:()=>import('./features/shop/shop.component').then(m=>m.ShopComponent),title:'Freshcart|Shop'},
    {path:'wishlist',loadComponent:()=>import('./features/wishlist/wishlist.component').then(m=>m.WishlistComponent),title:'Freshcart|Wishlist'},
    {
        path: 'allorders',
        canActivate: [authGuard],
        loadComponent: () => import('./features/orders/orders.component').then(m => m.OrdersComponent),
        title: 'Freshcart | My Orders',
    },    
    {path:'product-details',loadComponent:()=>import('./features/product-details/product-details.component').then(m=>m.ProductDetailsComponent),title:'Freshcart|Product details'},
    {path: 'categories/:id', component: CategoryDetailsComponent },
    { path: 'products/:id', component: ProductDetailsComponent },
    {
        path: 'account',
        canActivate: [authGuard],
        loadComponent: () =>
            import('./features/account-layout/account-layout.component').then(m => m.AccountLayoutComponent),
        children: [
            { path: '', pathMatch: 'full', redirectTo: 'addresses' },
            { path: 'addresses', loadComponent: () => import('./features/address/address.component').then(m => m.AddressComponent), title: 'Freshcart | Addresses' },
            { path: 'settings', loadComponent: () => import('./features/settings/settings.component').then(m => m.SettingsComponent), title: 'Freshcart | Settings' },
        ],
    },
    {
  path: 'contact',
  loadComponent: () => import('./features/contact/contact.component').then(m => m.ContactComponent),
  title: 'Freshcart | Contact Us',
},
    {
  path: '**',
  loadComponent: () => import('./features/not-found/not-found.component').then(m => m.NotFoundComponent),
  title: 'Freshcart | Page Not Found',
},
];
