import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink, Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './product-details.component.html',
  styleUrls: ['./product-details.component.css']
})
export class ProductDetailsComponent implements OnInit {
  product: any;
  quantity: number = 0;
  loading: boolean = true;

  constructor(
    private route: ActivatedRoute,
    private apiService: ApiService,
    private cartService: CartService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      const id = params['id'];
      this.apiService.getProductById(id).subscribe({
        next: (res) => {
          this.product = res;
          this.loading = false;
          // In a real app we'd fetch cart and find this product to set initial quantity
        },
        error: () => {
          this.loading = false;
        }
      });
    });
  }

  addToCart() {
    if (!this.authService.getToken()) {
      this.router.navigate(['/login']);
      return;
    }
    this.quantity = 1;
    this.cartService.updateCart(this.product.id, this.quantity).subscribe();
  }

  updateQuantity(change: number) {
    if (this.quantity + change >= 0) {
      this.quantity += change;
      this.cartService.updateCart(this.product.id, this.quantity).subscribe();
    }
  }
}
