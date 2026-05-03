import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { ProductCardComponent } from '../../components/product-card/product-card.component';

@Component({
  selector: 'app-product-listing',
  standalone: true,
  imports: [CommonModule, ProductCardComponent, RouterLink],
  templateUrl: './product-listing.component.html',
  styleUrls: ['./product-listing.component.css']
})
export class ProductListingComponent implements OnInit {
  products: any[] = [];
  searchQuery: string = '';
  categoryQuery: string = '';
  categories = ['Fruits', 'Vegetables', 'Dairy', 'Bakery', 'Staples'];

  constructor(
    private route: ActivatedRoute,
    private apiService: ApiService
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.searchQuery = params['search'] || '';
      this.categoryQuery = params['category'] || '';
      this.fetchProducts();
    });
  }

  fetchProducts() {
    this.apiService.getProducts(this.searchQuery, this.categoryQuery).subscribe(res => {
      this.products = res;
    });
  }
}
