import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-delivery',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="container page-container animate-fade-in">
      <div class="header">
        <h2>Delivery Partner Portal</h2>
        <p>Manage your active deliveries</p>
      </div>

      <div class="loading" *ngIf="loading">Loading assignments...</div>
      
      <div *ngIf="!loading && orders.length === 0" class="empty-state">
        <h3>No active deliveries</h3>
      </div>

      <div class="order-list" *ngIf="!loading && orders.length > 0">
        <div class="order-card" *ngFor="let order of orders">
          <div class="order-header">
            <div>
              <span class="order-id">{{ order.id }}</span>
            </div>
            <span class="status-badge" [class]="order.status">{{ order.status }}</span>
          </div>
          
          <div class="delivery-actions">
            <button class="btn btn-primary" *ngIf="order.status === 'placed'" (click)="updateStatus(order.id, 'out_for_delivery')">
              Pick Up Order
            </button>
            <button class="btn btn-success" *ngIf="order.status === 'out_for_delivery'" (click)="updateStatus(order.id, 'delivered')">
              Mark as Delivered
            </button>
            <span class="delivered-text" *ngIf="order.status === 'delivered'">
              ✅ Completed
            </span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-container { padding: 30px 0; max-width: 600px; }
    .header { margin-bottom: 20px; }
    .header h2 { font-weight: 800; font-size: 24px; color: #1e3a8a; }
    .order-card { background: white; border: 1px solid #eee; border-radius: 8px; padding: 20px; margin-bottom: 15px; }
    .order-header { display: flex; justify-content: space-between; margin-bottom: 20px; }
    .order-id { font-weight: bold; font-size: 16px; }
    .status-badge { padding: 4px 10px; border-radius: 20px; font-size: 12px; font-weight: bold; text-transform: uppercase; }
    .status-badge.placed { background: #fff3cd; color: #856404; }
    .status-badge.out_for_delivery { background: #cce5ff; color: #004085; }
    .status-badge.delivered { background: #d4edda; color: #155724; }
    .delivery-actions { display: flex; justify-content: center; border-top: 1px solid #eee; padding-top: 15px; }
    .delivery-actions button { width: 100%; padding: 12px; }
    .delivered-text { font-weight: bold; color: #155724; font-size: 16px; }
    .btn-success { background: #10b981; color: white; border: none; font-weight: bold; border-radius: 4px; cursor: pointer; }
    .btn-success:hover { background: #059669; }
  `]
})
export class DeliveryComponent implements OnInit {
  orders: any[] = [];
  loading = true;

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.fetchOrders();
  }

  fetchOrders() {
    this.http.get('http://localhost:3000/orders').subscribe((res: any) => {
      this.orders = res.reverse();
      this.loading = false;
    });
  }

  updateStatus(orderId: string, status: string) {
    this.http.put(`http://localhost:3000/orders/${orderId}/status`, { status }).subscribe(() => {
      this.fetchOrders();
    });
  }
}
