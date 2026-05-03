import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:3000';
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(this.hasToken());
  isAuthenticated$ = this.isAuthenticatedSubject.asObservable();
  
  private phoneSubject = new BehaviorSubject<string | null>(localStorage.getItem('phone'));
  phone$ = this.phoneSubject.asObservable();
  
  private roleSubject = new BehaviorSubject<string | null>(localStorage.getItem('role'));
  role$ = this.roleSubject.asObservable();

  constructor(private http: HttpClient, private router: Router) { }

  private hasToken(): boolean {
    return !!localStorage.getItem('token');
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  sendOtp(phone: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/send-otp`, { phone });
  }

  verifyOtp(phone: string, otp: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/verify-otp`, { phone, otp }).pipe(
      tap((res: any) => this.handleAuthSuccess(res.token, res.phone, 'user'))
    );
  }

  loginStaff(email: string, password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/login-staff`, { email, password }).pipe(
      tap((res: any) => this.handleAuthSuccess(res.token, res.name, res.role))
    );
  }

  private handleAuthSuccess(token: string, phoneOrName: string, role: string) {
    localStorage.setItem('token', token);
    localStorage.setItem('phone', phoneOrName);
    localStorage.setItem('role', role);
    this.isAuthenticatedSubject.next(true);
    this.phoneSubject.next(phoneOrName);
    this.roleSubject.next(role);
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('phone');
    localStorage.removeItem('role');
    this.isAuthenticatedSubject.next(false);
    this.phoneSubject.next(null);
    this.roleSubject.next(null);
    this.router.navigate(['/']);
  }
}
