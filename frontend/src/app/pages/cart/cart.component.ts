import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.css']
})
export class CartComponent implements OnInit {
  cartItems: any[] = [];
  totalPrice: number = 0;
  loading: boolean = true;

  constructor(private cartService: CartService, private router: Router) {}

  ngOnInit(): void {
    this.fetchCart();
  }

  fetchCart() {
    this.cartService.getCart().subscribe({
      next: (res) => {
        this.cartItems = res.items;
        this.totalPrice = res.totalPrice;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.router.navigate(['/login']);
      }
    });
  }

  updateQuantity(productId: string, currentQty: number, change: number) {
    const newQty = currentQty + change;
    if (newQty >= 0) {
      this.cartService.updateCart(productId, newQty).subscribe(() => {
        this.fetchCart();
      });
    }
  }

  checkout() {
    this.router.navigate(['/checkout']);
  }
}
