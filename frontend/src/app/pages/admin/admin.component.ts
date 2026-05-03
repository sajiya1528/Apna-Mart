import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="container page-container animate-fade-in">
      <div class="header">
        <h2>Admin Dashboard</h2>
        <p>Overview of all placed orders.</p>
      </div>

      <div class="loading" *ngIf="loading">Loading orders...</div>
      
      <div *ngIf="!loading && orders.length === 0" class="empty-state">
        <h3>No orders yet!</h3>
      </div>

      <div class="stats" *ngIf="!loading && orders.length > 0">
        <div class="stat-card">
          <h4>Total Orders</h4>
          <div class="stat-value">{{ orders.length }}</div>
        </div>
        <div class="stat-card">
          <h4>Total Revenue</h4>
          <div class="stat-value">₹{{ getTotalRevenue() }}</div>
        </div>
      </div>

      <div class="order-list" *ngIf="!loading && orders.length > 0">
        <div class="order-card" *ngFor="let order of orders">
          <div class="order-header">
            <div>
              <span class="order-id">{{ order.id }}</span>
              <span class="order-date">{{ order.date | date:'medium' }}</span>
            </div>
            <span class="status-badge" [class]="order.status">{{ order.status }}</span>
          </div>
          <div class="order-items">
            <span *ngFor="let item of order.items; let last = last">
              {{ item.quantity }}x {{ item.product.name }}{{ !last ? ', ' : '' }}
            </span>
          </div>
          <div class="order-footer">
            <div class="total">Total: ₹{{ order.totalPrice }}</div>
            <select [value]="order.status" (change)="updateStatus(order.id, $event)">
              <option value="placed">Placed</option>
              <option value="out_for_delivery">Out for Delivery</option>
              <option value="delivered">Delivered</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-container { padding: 30px 0; }
    .header { margin-bottom: 20px; }
    .header h2 { font-weight: 800; font-size: 24px; }
    .stats { display: flex; gap: 20px; margin-bottom: 30px; }
    .stat-card { background: white; padding: 20px; border-radius: 8px; border: 1px solid #eee; flex: 1; }
    .stat-card h4 { color: #666; font-size: 14px; margin-bottom: 10px; }
    .stat-value { font-size: 28px; font-weight: 800; color: var(--primary-color); }
    .order-card { background: white; border: 1px solid #eee; border-radius: 8px; padding: 20px; margin-bottom: 15px; }
    .order-header { display: flex; justify-content: space-between; margin-bottom: 15px; }
    .order-id { font-weight: bold; margin-right: 10px; }
    .order-date { color: #888; font-size: 13px; }
    .status-badge { padding: 4px 10px; border-radius: 20px; font-size: 12px; font-weight: bold; text-transform: uppercase; }
    .status-badge.placed { background: #fff3cd; color: #856404; }
    .status-badge.out_for_delivery { background: #cce5ff; color: #004085; }
    .status-badge.delivered { background: #d4edda; color: #155724; }
    .order-items { font-size: 14px; color: #555; margin-bottom: 15px; }
    .order-footer { display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #eee; padding-top: 15px; }
    .total { font-weight: bold; font-size: 16px; }
    select { padding: 8px; border-radius: 4px; border: 1px solid #ddd; }
  `]
})
export class AdminComponent implements OnInit {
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

  getTotalRevenue() {
    return this.orders.reduce((sum, o) => sum + o.totalPrice, 0);
  }

  updateStatus(orderId: string, event: any) {
    const status = event.target.value;
    this.http.put(`http://localhost:3000/orders/${orderId}/status`, { status }).subscribe(() => {
      this.fetchOrders();
    });
  }
}
