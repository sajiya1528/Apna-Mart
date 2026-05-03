import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './product-card.component.html',
  styleUrls: ['./product-card.component.css']
})
export class ProductCardComponent {
  @Input() product: any;
  quantity: number = 0;

  constructor(
    private cartService: CartService,
    private authService: AuthService,
    private router: Router
  ) {}

  addToCart(event: Event) {
    event.stopPropagation();
    event.preventDefault();

    if (!this.authService.getToken()) {
      this.router.navigate(['/login']);
      return;
    }

    this.quantity = 1;
    this.cartService.updateCart(this.product.id, this.quantity).subscribe();
  }

  updateQuantity(event: Event, change: number) {
    event.stopPropagation();
    event.preventDefault();
    
    if (this.quantity + change >= 0) {
      this.quantity += change;
      this.cartService.updateCart(this.product.id, this.quantity).subscribe();
    }
  }
}
