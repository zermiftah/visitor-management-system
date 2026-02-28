import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-alert',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div *ngIf="isOpen" class="fixed top-4 right-4 z-50 max-w-md">
      <div [class]="'border rounded-xl shadow-lg p-4 ' + (type === 'success' ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200')">
        <div class="flex items-start gap-3">
          <div [class]="'rounded-full p-2 ' + (type === 'success' ? 'bg-green-100' : 'bg-red-100')">
            <svg *ngIf="type === 'success'" class="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
            <svg *ngIf="type !== 'success'" class="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </div>
          <div class="flex-1">
            <h3 [class]="'font-semibold ' + (type === 'success' ? 'text-green-800' : 'text-red-800')">{{ title }}</h3>
            <p [class]="'text-sm mt-1 ' + (type === 'success' ? 'text-green-600' : 'text-red-600')">{{ message }}</p>
          </div>
          <button (click)="close.emit()" class="text-gray-400 hover:text-gray-600">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  `
})
export class AlertComponent implements OnChanges, OnDestroy {
  @Input() isOpen = false;
  @Input() type: 'success' | 'error' = 'success';
  @Input() title = '';
  @Input() message = '';
  @Output() close = new EventEmitter<void>();

  private timer: any;

  ngOnChanges(changes: SimpleChanges) {
    if (changes['isOpen']?.currentValue) {
      this.timer = setTimeout(() => this.close.emit(), 5000);
    }
  }

  ngOnDestroy() {
    if (this.timer) clearTimeout(this.timer);
  }
}
