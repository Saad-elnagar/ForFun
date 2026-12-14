import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { firstValueFrom } from 'rxjs';

interface Product {
  id: number;
  name: string;
}

type ApiStatus = 'checking' | 'connected' | 'disconnected';

@Component({
  imports: [CommonModule, ReactiveFormsModule],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly formBuilder = inject(FormBuilder);

  protected readonly products = signal<Product[]>([]);
  protected readonly loading = signal(false);
  protected readonly apiStatus = signal<ApiStatus>('checking');
  protected readonly saving = signal(false);
  protected readonly errorMessage = signal('');
  protected readonly successMessage = signal('');
  protected readonly editingId = signal<number | null>(null);
  protected readonly productForm = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(200), Validators.pattern(/\S/)]],
  });

  ngOnInit(): void {
    void this.loadProducts();
  }

  protected async loadProducts(): Promise<void> {
    this.loading.set(true);
    this.errorMessage.set('');

    try {
      this.products.set(await firstValueFrom(this.http.get<Product[]>('/Product/GetAll')));
      this.apiStatus.set('connected');
    } catch {
      this.apiStatus.set('disconnected');
      this.errorMessage.set('Could not load products. Check that the API and database are running.');
    } finally {
      this.loading.set(false);
    }
  }

  protected editProduct(product: Product): void {
    this.editingId.set(product.id);
    this.productForm.setValue({ name: product.name });
    this.errorMessage.set('');
    this.successMessage.set('');
  }

  protected cancelEdit(): void {
    this.editingId.set(null);
    this.productForm.reset({ name: '' });
    this.errorMessage.set('');
    this.successMessage.set('');
  }

  protected async saveProduct(): Promise<void> {
    const name = this.productForm.controls.name.value.trim();
    if (this.productForm.invalid || !name) {
      this.productForm.controls.name.markAsTouched();
      return;
    }

    this.saving.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');
    const id = this.editingId();

    try {
      if (id === null) {
        await firstValueFrom(this.http.post<Product>('/Product', { name }));
      } else {
        await firstValueFrom(this.http.put<void>(`/Product/${id}`, { name }));
      }

      this.cancelEdit();
      this.successMessage.set(id === null ? 'Product added.' : 'Product updated.');
      await this.loadProducts();
    } catch {
      this.errorMessage.set('Could not save the product. Please try again.');
    } finally {
      this.saving.set(false);
    }
  }

  protected async deleteProduct(product: Product): Promise<void> {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) {
      return;
    }

    this.errorMessage.set('');
    this.successMessage.set('');
    try {
      await firstValueFrom(this.http.delete<void>(`/Product/${product.id}`));
      if (this.editingId() === product.id) {
        this.cancelEdit();
      }
      this.successMessage.set('Product deleted.');
      await this.loadProducts();
    } catch {
      this.errorMessage.set('Could not delete the product. It may have already been removed.');
    }
  }
}
