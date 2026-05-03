import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './checkout.component.html',
  styleUrls: ['./checkout.component.css']
})
export class CheckoutComponent {
  isProcessing = false;
  isSuccess = false;

  constructor(private cartService: CartService, private router: Router) {}

  placeOrder() {
    this.isProcessing = true;
    
    // Simulate payment delay
    setTimeout(() => {
      this.cartService.checkout().subscribe({
        next: () => {
          this.isProcessing = false;
          this.isSuccess = true;
          
          setTimeout(() => {
            this.router.navigate(['/']);
          }, 3000);
        },
        error: () => {
          this.isProcessing = false;
          alert('Checkout failed');
        }
      });
    }, 1500);
  }
}
