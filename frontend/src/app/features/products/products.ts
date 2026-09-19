import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { Product } from '../../core/models/product.model';
import { PRODUCTS } from '../../core/models/product-data';


@Component({
  imports: [FormsModule, RouterLink],
  standalone: true,
  selector: 'app-products',
  styleUrl: './products.scss',
  templateUrl: './products.html',
})
export class Products {
    readonly products: Product[] = PRODUCTS;

  readonly categories = [
    'All',
    'Plywood',
    'Laminates',
    'Hardware'
  ];

  readonly brands = [
    'All',
    'Kridha',
    'Prisha Enterprises'
  ];

  selectedCategory = 'All';

  selectedBrand = 'All';

  searchTerm = '';


  get filteredProducts(): Product[] {

    const search = this.searchTerm
      .trim()
      .toLowerCase();

    return this.products.filter(product => {

      const matchesCategory =
        this.selectedCategory === 'All' ||
        product.category === this.selectedCategory;

      const matchesBrand =
        this.selectedBrand === 'All' ||
        (product.brand ?? product.brand_name) === this.selectedBrand;

      const descriptionText = product.description?.toLowerCase() ?? '';

      const matchesSearch =
        !search ||
        product.name.toLowerCase().includes(search) ||
        product.category.toLowerCase().includes(search) ||
        descriptionText.includes(search);

      return (
        matchesCategory &&
        matchesBrand &&
        matchesSearch
      );

    });

  }


  selectCategory(category: string): void {

    this.selectedCategory = category;

  }


  selectBrand(brand: string): void {

    this.selectedBrand = brand;

  }


  clearFilters(): void {

    this.selectedCategory = 'All';

    this.selectedBrand = 'All';

    this.searchTerm = '';

  }


  getProductWhatsAppUrl(product: Product): string {

    const phone = '918090309996';

    const brandName = product.brand ?? product.brand_name ?? 'Prisha Enterprises';

    const message =
      `Hello Prisha Enterprises,%0A%0A` +
      `I am interested in ${product.name}.%0A` +
      `Brand: ${brandName}%0A` +
      `Category: ${product.category}%0A%0A` +
      `Please share product details and pricing.`;

    return `https://wa.me/${phone}?text=${message}`;

  }

}
