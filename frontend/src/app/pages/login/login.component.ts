import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  loginMode: 'customer' | 'staff' = 'customer';
  step: 1 | 2 = 1;
  phone = '';
  otp = '';
  
  // Staff fields
  email = '';
  password = '';
  
  error = '';
  isLoading = false;

  constructor(private authService: AuthService, private router: Router) {}

  switchMode(mode: 'customer' | 'staff') {
    this.loginMode = mode;
    this.error = '';
    this.step = 1;
  }

  sendOtp() {
    if (!this.phone || this.phone.length < 10) {
      this.error = 'Please enter a valid phone number (e.g., +919876543210)';
      return;
    }

    const formattedPhone = this.phone.startsWith('+') ? this.phone : `+91${this.phone}`;
    this.isLoading = true;
    this.error = '';

    this.authService.sendOtp(formattedPhone).subscribe({
      next: () => {
        this.step = 2;
        this.phone = formattedPhone;
        this.isLoading = false;
      },
      error: (err) => {
        this.error = err.error.message || 'Failed to send OTP. Check console/network.';
        this.isLoading = false;
      }
    });
  }

  verifyOtp() {
    if (!this.otp || this.otp.length < 4) {
      this.error = 'Please enter a valid OTP';
      return;
    }

    this.isLoading = true;
    this.error = '';

    this.authService.verifyOtp(this.phone, this.otp).subscribe({
      next: () => {
        this.isLoading = false;
        this.router.navigate(['/']);
      },
      error: (err) => {
        this.error = err.error.message || 'Invalid OTP. Please try again.';
        this.isLoading = false;
      }
    });
  }

  loginStaff() {
    if (!this.email || !this.password) {
      this.error = 'Email and password are required';
      return;
    }
    
    this.isLoading = true;
    this.error = '';
    
    this.authService.loginStaff(this.email, this.password).subscribe({
      next: (res) => {
        this.isLoading = false;
        if (res.role === 'admin') {
          this.router.navigate(['/admin']);
        } else if (res.role === 'delivery') {
          this.router.navigate(['/delivery']);
        } else {
          this.router.navigate(['/']);
        }
      },
      error: (err) => {
        this.error = err.error.message || 'Invalid credentials';
        this.isLoading = false;
      }
    });
  }
}
