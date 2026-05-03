import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { AuthService } from './auth.service';
import { tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private apiUrl = 'http://localhost:3000';
  
  private cartCountSubject = new BehaviorSubject<number>(0);
  cartCount$ = this.cartCountSubject.asObservable();

  constructor(private http: HttpClient, private authService: AuthService) {
    if (this.authService.getToken()) {
      this.refreshCart();
    }
    
    this.authService.isAuthenticated$.subscribe(isAuth => {
      if (isAuth) {
        this.refreshCart();
      } else {
        this.cartCountSubject.next(0);
      }
    });
  }

  private getHeaders(): HttpHeaders {
    return new HttpHeaders({
      'Authorization': `Bearer ${this.authService.getToken()}`
    });
  }

  getCart(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/cart`, { headers: this.getHeaders() });
  }

  updateCart(productId: string, quantity: number): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/cart`, { productId, quantity }, { headers: this.getHeaders() }).pipe(
      tap(() => this.refreshCart())
    );
  }

  checkout(): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/checkout`, {}, { headers: this.getHeaders() }).pipe(
      tap(() => this.cartCountSubject.next(0))
    );
  }

  refreshCart() {
    this.getCart().subscribe({
      next: (cart) => {
        const count = cart.items.reduce((sum: number, item: any) => sum + item.quantity, 0);
        this.cartCountSubject.next(count);
      },
      error: () => this.cartCountSubject.next(0)
    });
  }
}
