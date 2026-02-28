import { Component, OnInit, OnDestroy, HostListener, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { AlertComponent } from '../../shared/components/alert/alert.component';
import { AuthService } from '../../core/auth.service';

const API = 'http://172.16.200.26:5002/api';

@Component({
  selector: 'app-visitor-list',
  standalone: true,
  imports: [CommonModule, FormsModule, SidebarComponent, AlertComponent],
  template: `
    <app-sidebar></app-sidebar>
    <app-alert [isOpen]="alert.isOpen" [type]="alert.type" [title]="alert.title" [message]="alert.message" (close)="alert.isOpen = false"></app-alert>

    <main [class]="'transition-all duration-500 ease-in-out bg-slate-50 min-h-screen ' + (sidebarCollapsed ? 'xl:ml-20' : 'xl:ml-72') + ' pt-20 xl:pt-3'">

      <!-- Delete Confirm Modal -->
      <div *ngIf="deleteConfirmOpen" class="fixed inset-0 z-50 overflow-y-auto">
        <div class="flex min-h-screen items-center justify-center p-4">
          <div class="fixed inset-0 bg-black bg-opacity-30" (click)="deleteConfirmOpen = false"></div>
          <div class="relative bg-white rounded-lg shadow-xl max-w-md w-full">
            <div class="p-6">
              <div class="flex items-center justify-center w-12 h-12 mx-auto bg-red-100 rounded-full mb-4">
                <svg class="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                </svg>
              </div>
              <h3 class="text-lg font-semibold text-slate-900 text-center mb-2">Hapus Data Visitor</h3>
              <p class="text-slate-600 text-center mb-6">Apakah Anda yakin ingin menghapus data visitor <span class="font-semibold text-slate-900">{{ visitorToDelete?.nama }}</span>?</p>
              <div class="flex gap-3">
                <button (click)="deleteConfirmOpen = false" class="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 font-medium">Batal</button>
                <button (click)="confirmDelete()" [disabled]="deleting" class="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium flex items-center justify-center gap-2 disabled:opacity-50">
                  <div *ngIf="deleting" class="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                  {{ deleting ? 'Menghapus...' : 'Hapus' }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Photo Preview Modal -->
      <div *ngIf="photoPreview.isOpen" class="fixed inset-0 z-50 overflow-hidden">
        <div class="absolute inset-0 bg-black/40 backdrop-blur-sm" (click)="photoPreview.isOpen = false"></div>
        <div class="relative h-full flex items-center justify-center p-4 sm:p-6">
          <div class="relative bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[95vh] overflow-hidden">
            <div class="px-6 py-4 border-b border-slate-200 bg-white flex items-center justify-between">
              <h3 class="text-lg font-bold text-slate-900">{{ photoPreview.title }}</h3>
              <button (click)="photoPreview.isOpen = false" class="text-slate-400 hover:text-slate-600 p-2 hover:bg-slate-100 rounded-lg">
                <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
              </button>
            </div>
            <div class="relative bg-slate-100 flex items-center justify-center" style="height: calc(95vh - 100px); min-height: 400px;">
              <img [src]="photoPreview.url" [alt]="photoPreview.title" class="max-w-full max-h-full object-contain rounded-lg shadow-lg" (error)="handleImgError($event)"/>
            </div>
          </div>
        </div>
      </div>

      <!-- Scan Modal -->
      <div *ngIf="showScanModal && scannedVisitor" class="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-3 sm:p-4">
        <div class="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[95vh] overflow-y-auto">
          <div [class]="'px-4 sm:px-6 py-4 border-b border-slate-200 ' + (isExpired ? 'bg-gradient-to-r from-red-50 to-rose-50' : scanAction === 'in' ? 'bg-gradient-to-r from-emerald-50 to-teal-50' : 'bg-gradient-to-r from-blue-50 to-indigo-50')">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-3">
                <div [class]="'p-2 rounded-lg shadow-sm ' + (isExpired ? 'bg-red-600' : scanAction === 'in' ? 'bg-emerald-600' : 'bg-blue-600')">
                  <svg class="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" [attr.d]="isExpired ? 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z' : scanAction === 'in' ? 'M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1' : 'M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1'"/>
                  </svg>
                </div>
                <div>
                  <h2 class="text-lg sm:text-xl font-bold text-slate-900">
                    {{ isExpired ? 'Barcode Expired' : scanAction === 'in' ? 'Check In Pengunjung' : 'Check Out Pengunjung' }}
                  </h2>
                  <p class="text-slate-600 text-xs mt-0.5">{{ isExpired ? 'Barcode sudah tidak dapat digunakan' : 'Konfirmasi data sebelum melanjutkan' }}</p>
                </div>
              </div>
              <button (click)="handleCloseModal()" [disabled]="processingAction" class="text-slate-400 hover:text-slate-600 p-1">
                <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
              </button>
            </div>
          </div>
          <div class="p-4 sm:p-6 space-y-4">
            <!-- Visitor info -->
            <div class="bg-gradient-to-br from-slate-50 to-slate-100 rounded-lg p-4 border border-slate-200">
              <h3 class="text-base font-bold text-slate-900 mb-0.5">{{ scannedVisitor.nama }}</h3>
              <p class="text-slate-600 font-mono text-xs">NIK: {{ scannedVisitor.nik }}</p>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div *ngFor="let detail of visitorDetails" class="bg-slate-50/50 rounded-lg p-3 border border-slate-200">
                <div class="text-[10px] font-semibold text-slate-500 uppercase tracking-wide mb-1">{{ detail.label }}</div>
                <p class="text-slate-900 font-medium text-xs truncate">{{ detail.value }}</p>
              </div>
            </div>
          </div>
          <div class="px-4 sm:px-6 py-4 border-t border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row gap-2.5">
            <button (click)="handleCloseModal()" [disabled]="processingAction" class="flex-1 bg-white hover:bg-slate-50 text-slate-700 px-4 py-2.5 rounded-lg border border-slate-300 font-semibold text-sm">
              {{ isExpired ? 'Tutup' : 'Batal' }}
            </button>
            <button *ngIf="!isExpired" (click)="handleApproveAction()" [disabled]="processingAction"
              [class]="'flex-1 text-white px-4 py-2.5 rounded-lg font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-50 shadow-sm ' + (scanAction === 'in' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-blue-600 hover:bg-blue-700')">
              <div *ngIf="processingAction" class="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
              {{ processingAction ? 'Memproses...' : (scanAction === 'in' ? 'Konfirmasi Check In' : 'Konfirmasi Check Out') }}
            </button>
          </div>
        </div>
      </div>

      <!-- Webcam Modal -->
      <div *ngIf="showWebcam" class="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[60] p-3 sm:p-4">
        <div class="bg-white rounded-xl shadow-2xl w-full max-w-2xl">
          <div [class]="'px-4 sm:px-6 py-4 border-b border-slate-200 ' + (scanAction === 'in' ? 'bg-gradient-to-r from-emerald-50 to-teal-50' : 'bg-gradient-to-r from-blue-50 to-indigo-50')">
            <div class="flex items-center justify-between">
              <h2 class="text-lg font-bold text-slate-900">Ambil Foto {{ scanAction === 'in' ? 'Check In' : 'Check Out' }}</h2>
              <button (click)="handleWebcamClose()" class="text-slate-400 hover:text-slate-600 p-1">
                <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
              </button>
            </div>
          </div>
          <div class="p-4 space-y-4">
            <div class="relative bg-slate-900 rounded-lg overflow-hidden aspect-video">
              <video *ngIf="!capturedImage" #videoEl autoplay playsinline muted class="w-full h-full object-cover"></video>
              <img *ngIf="capturedImage" [src]="capturedImage.url" class="w-full h-full object-cover"/>
              <div *ngIf="!capturedImage" class="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div class="border-4 border-white/50 rounded-lg w-64 h-64 sm:w-80 sm:h-80"></div>
              </div>
            </div>
            <div *ngIf="webcamError" class="bg-red-50 border border-red-200 rounded-lg p-3">
              <p class="text-sm text-red-800">{{ webcamError }}</p>
            </div>
          </div>
          <div class="px-4 sm:px-6 py-4 border-t border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row gap-2.5">
            <button (click)="handleWebcamClose()" class="flex-1 bg-white hover:bg-slate-50 text-slate-700 px-4 py-2.5 rounded-lg border border-slate-300 font-semibold text-sm">Batal</button>
            <button *ngIf="!capturedImage" (click)="capturePhoto()" [disabled]="!!webcamError"
              [class]="'flex-1 text-white px-4 py-2.5 rounded-lg font-semibold text-sm flex items-center justify-center gap-2 ' + (scanAction === 'in' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-blue-600 hover:bg-blue-700')">
              <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z M15 13a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
              Ambil Foto
            </button>
            <ng-container *ngIf="capturedImage">
              <button (click)="retakePhoto()" class="flex-1 bg-white hover:bg-slate-50 text-slate-700 px-4 py-2.5 rounded-lg border border-slate-300 font-semibold text-sm">Ambil Ulang</button>
              <button (click)="confirmPhoto()" [disabled]="isProcessingWebcam"
                [class]="'flex-1 text-white px-4 py-2.5 rounded-lg font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-50 ' + (scanAction === 'in' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-blue-600 hover:bg-blue-700')">
                <div *ngIf="isProcessingWebcam" class="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                {{ isProcessingWebcam ? 'Memproses...' : 'Gunakan Foto Ini' }}
              </button>
            </ng-container>
          </div>
        </div>
      </div>

      <!-- Main Content -->
      <div class="p-4 md:p-6">
        <!-- Header -->
        <div class="bg-white rounded-xl shadow-sm border border-slate-200 p-4 mb-4">
          <div class="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <div>
              <h1 class="text-xl font-bold text-slate-900">Visitor List</h1>
              <p class="text-slate-500 text-sm mt-0.5">{{ pagination.totalData }} total visitor</p>
            </div>
            <div class="flex gap-2 flex-wrap">
              <div class="relative flex-1 sm:flex-none">
                <svg class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
                </svg>
                <input [(ngModel)]="filterText" (ngModelChange)="onFilterChange()" type="text" placeholder="Search..." class="pl-9 pr-4 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-400 focus:border-transparent w-full sm:w-64"/>
              </div>
              <select [(ngModel)]="statusFilter" (ngModelChange)="onFilterChange()" class="px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-400 focus:border-transparent">
                <option value="">All Status</option>
                <option value="pending">Pending</option>
                <option value="approve in">Approve In</option>
                <option value="approve out">Approve Out</option>
              </select>
              <button (click)="handleRefresh()" class="p-2 text-slate-500 hover:text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors">
                <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
              </button>
            </div>
          </div>
        </div>

        <!-- Table -->
        <div class="bg-white rounded-xl shadow-sm border border-slate-200">
          <div *ngIf="loading" class="flex items-center justify-center py-12">
            <div class="animate-spin rounded-full h-10 w-10 border-2 border-slate-200 border-t-slate-600"></div>
          </div>
          <div *ngIf="error && !loading" class="flex items-center justify-center py-12 flex-col gap-3">
            <p class="text-red-500 text-sm">{{ error }}</p>
            <button (click)="handleRefresh()" class="px-4 py-2 bg-slate-700 text-white rounded-lg text-sm">Muat Ulang</button>
          </div>
          <div *ngIf="!loading && !error" class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead class="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th class="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase sticky left-0 bg-slate-50 border-r border-slate-200">Visitor</th>
                  <th class="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Company</th>
                  <th class="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Phone</th>
                  <th class="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Vehicle</th>
                  <th class="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Destination</th>
                  <th class="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Visit Type</th>
                  <th class="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Security</th>
                  <th class="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Status</th>
                  <th class="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Visit Period</th>
                  <th class="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Check In</th>
                  <th class="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Foto In</th>
                  <th class="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Check Out</th>
                  <th class="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Foto Out</th>
                  <th *ngIf="isSuperAdmin" class="px-4 py-3 text-center text-xs font-semibold text-slate-500 uppercase">Aksi</th>
                </tr>
              </thead>
              <tbody class="bg-white divide-y divide-slate-200">
                <tr *ngFor="let visitor of visitors; let last = last" class="hover:bg-slate-50 transition-colors duration-150">
                  <td class="px-4 py-3 sticky left-0 bg-white hover:bg-slate-50 border-r border-slate-200">
                    <div class="flex items-start gap-2.5">
                      <div class="bg-gradient-to-br from-slate-700 to-slate-800 p-1.5 rounded-lg flex-shrink-0">
                        <svg class="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                      </div>
                      <div class="min-w-0">
                        <div class="font-semibold text-slate-900 text-xs truncate">{{ visitor.nama || '-' }}</div>
                        <div class="text-[11px] text-slate-500 mt-0.5">NIK: {{ visitor.nik || '-' }}</div>
                        <div class="text-[10px] text-slate-400 mt-0.5">{{ visitor.department || '-' }}</div>
                      </div>
                    </div>
                  </td>
                  <td class="px-4 py-3"><div class="text-xs text-slate-900 truncate max-w-[200px]">{{ visitor.nama_perusahaan || '-' }}</div></td>
                  <td class="px-4 py-3 whitespace-nowrap"><div class="text-xs text-slate-900 font-mono">{{ visitor.no_telp || '-' }}</div></td>
                  <td class="px-4 py-3">
                    <div class="text-xs text-slate-900 truncate max-w-[120px]">{{ visitor.jenis_kendaraan || '-' }}</div>
                    <div *ngIf="visitor.no_plat" class="text-[11px] text-slate-500 font-mono mt-0.5">{{ visitor.no_plat }}</div>
                  </td>
                  <td class="px-4 py-3">
                    <div class="max-w-[180px]">
                      <div class="text-xs font-medium text-slate-900 truncate">{{ visitor.dept_dituju || '-' }}</div>
                      <div class="text-[11px] text-slate-500 mt-0.5 truncate">PIC: {{ visitor.pic_dituju || '-' }}</div>
                    </div>
                  </td>
                  <td class="px-4 py-3">
                    <div class="text-xs font-medium text-slate-900">{{ visitor.visit_type || '-' }}</div>
                    <div *ngIf="visitor.total_visitor_group" class="text-[11px] text-slate-500">{{ visitor.total_visitor_group }} orang</div>
                  </td>
                  <td class="px-4 py-3"><div class="text-xs text-slate-900 truncate max-w-[200px]">{{ visitor.security || '-' }}</div></td>
                  <td class="px-4 py-3 whitespace-nowrap">
                    <span [class]="'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border ' + getStatusClass(visitor.reques_status)">
                      {{ getStatusLabel(visitor.reques_status) }}
                    </span>
                  </td>
                  <td class="px-4 py-3 whitespace-nowrap">
                    <div class="text-xs text-slate-900">{{ formatDateOnly(visitor.date_visit_start) }} - {{ formatDateOnly(visitor.date_visit_end) }}</div>
                  </td>
                  <td class="px-4 py-3 whitespace-nowrap">
                    <div class="text-xs text-slate-900">{{ formatDate(visitor.in_date) }}</div>
                  </td>
                  <td class="px-4 py-3 whitespace-nowrap">
                    <button *ngIf="visitor.photo_checkin" (click)="openPhotoPreview(visitor.photo_checkin, 'Foto Check In - ' + visitor.nama)" class="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-md text-xs font-medium border border-emerald-200">
                      <svg class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z M15 13a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                      Lihat
                    </button>
                    <span *ngIf="!visitor.photo_checkin" class="text-xs text-slate-400">-</span>
                  </td>
                  <td class="px-4 py-3 whitespace-nowrap">
                    <div class="text-xs text-slate-900">{{ formatDate(visitor.out_date) }}</div>
                  </td>
                  <td class="px-4 py-3 whitespace-nowrap">
                    <button *ngIf="visitor.photo_checkout" (click)="openPhotoPreview(visitor.photo_checkout, 'Foto Check Out - ' + visitor.nama)" class="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-md text-xs font-medium border border-blue-200">
                      <svg class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z M15 13a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                      Lihat
                    </button>
                    <span *ngIf="!visitor.photo_checkout" class="text-xs text-slate-400">-</span>
                  </td>
                  <td *ngIf="isSuperAdmin" class="px-4 py-3 whitespace-nowrap">
                    <div class="flex items-center justify-center">
                      <button (click)="openDeleteConfirm(visitor)" class="bg-red-500 hover:bg-red-600 text-white p-1.5 rounded-lg transition-colors">
                        <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
            <div *ngIf="loadingMore" class="flex items-center justify-center py-6 gap-2">
              <div class="animate-spin rounded-full h-5 w-5 border-2 border-slate-200 border-t-slate-600"></div>
              <span class="text-slate-600 text-xs">Memuat lebih banyak...</span>
            </div>
            <div *ngIf="!loadingMore && !pagination.hasNextPage && visitors.length > 0" class="text-center py-4 text-slate-500 text-xs border-t border-slate-200">
              Semua data telah dimuat
            </div>
            <div class="p-4 border-t border-slate-200 flex justify-end">
              <button *ngIf="pagination.hasNextPage" (click)="loadMore()" [disabled]="loadingMore" class="px-4 py-2 bg-slate-700 hover:bg-slate-800 text-white rounded-lg text-sm font-medium disabled:opacity-50">
                Load More
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  `
})
export class VisitorListComponent implements OnInit, OnDestroy {
  visitors: any[] = [];
  error: string | null = null;
  loading = false;
  loadingMore = false;
  filterText = '';
  statusFilter = '';
  pagination = { currentPage: 1, totalPages: 1, totalData: 0, hasNextPage: false };
  sidebarCollapsed = false;
  private sidebarInterval: any;
  private filterTimeout: any;
  private eventSource: EventSource | null = null;

  // Scan
  scanBuffer = '';
  showScanModal = false;
  scannedVisitor: any = null;
  scanAction: 'in' | 'out' | null = null;
  processingAction = false;

  // Webcam
  showWebcam = false;
  capturedImage: { url: string; blob: Blob } | null = null;
  webcamError: string | null = null;
  isProcessingWebcam = false;
  private videoStream: MediaStream | null = null;
  private videoElement: HTMLVideoElement | null = null;
  private canvasElement: HTMLCanvasElement | null = null;

  // Delete
  deleteConfirmOpen = false;
  visitorToDelete: any = null;
  deleting = false;

  // Photo preview
  photoPreview = { isOpen: false, url: '', title: '' };

  alert = { isOpen: false, type: 'success' as 'success' | 'error', title: '', message: '' };

  get isSuperAdmin(): boolean { return this.auth.isSuperAdmin(); }
  get isSecurityDept(): boolean { return this.auth.isSecurityDept(); }

  get isExpired(): boolean {
    if (!this.scannedVisitor) return false;
    if (this.scannedVisitor.out_date) return true;
    if (this.scannedVisitor.date_visit_end) {
      const end = new Date(this.scannedVisitor.date_visit_end); end.setHours(0,0,0,0);
      const today = new Date(); today.setHours(0,0,0,0);
      return end < today;
    }
    return false;
  }

  get visitorDetails(): { label: string; value: string }[] {
    if (!this.scannedVisitor) return [];
    return [
      { label: 'Department', value: this.scannedVisitor.department || '-' },
      { label: 'Telepon', value: this.scannedVisitor.no_telp || '-' },
      { label: 'Perusahaan', value: this.scannedVisitor.nama_perusahaan || '-' },
      { label: 'Kendaraan', value: this.scannedVisitor.jenis_kendaraan || '-' },
      { label: 'Dept. Dituju', value: this.scannedVisitor.dept_dituju || '-' },
      { label: 'PIC Dituju', value: this.scannedVisitor.pic_dituju || '-' },
    ];
  }

  constructor(private http: HttpClient, private auth: AuthService, private router: Router, private elRef: ElementRef) {}

  ngOnInit() {
    const saved = localStorage.getItem('sidebarCollapsedFI');
    if (saved) this.sidebarCollapsed = saved === 'true';
    this.sidebarInterval = setInterval(() => { this.sidebarCollapsed = localStorage.getItem('sidebarCollapsedFI') === 'true'; }, 100);
    this.fetchVisitors(1, false);
  }

  ngOnDestroy() {
    clearInterval(this.sidebarInterval);
    clearTimeout(this.filterTimeout);
    this.eventSource?.close();
    this.stopCamera();
  }

  @HostListener('window:keypress', ['$event'])
  onKeyPress(e: KeyboardEvent) {
    const tag = (e.target as HTMLElement).tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (this.showScanModal) return;
    if (!this.isSecurityDept) return;

    if (e.key === 'Enter') {
      if (this.scanBuffer.trim().length > 0) {
        this.processBarcodeScann(this.scanBuffer.trim());
        this.scanBuffer = '';
      }
      return;
    }
    if (e.key.length === 1) this.scanBuffer += e.key;
  }

  onFilterChange() {
    clearTimeout(this.filterTimeout);
    this.filterTimeout = setTimeout(() => this.fetchVisitors(1, false), 500);
  }

  async processBarcodeScann(scannedId: string) {
    try {
      const normalizedId = scannedId.trim().toUpperCase();
      let visitor = this.visitors.find(v => v.id.toUpperCase() === normalizedId);
      if (!visitor) {
        const r = await this.http.post<any>(`${API}/request-visit-paginated`, { search: scannedId, page: 1, limit: 1 }).toPromise();
        if (r.success && r.data.length > 0) visitor = r.data[0];
        else { this.showAlert('error', 'Not Found', 'Data pengunjung tidak ditemukan!'); return; }
      }
      this.scannedVisitor = visitor;
      this.scanAction = !visitor.in_date ? 'in' : 'out';
      this.showScanModal = true;
      this.playBeep();
    } catch { this.showAlert('error', 'Scan Error', 'Gagal memproses scan barcode!'); }
  }

  playBeep() {
    try {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.frequency.value = 800; osc.type = 'sine';
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
      osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.1);
    } catch {}
  }

  handleApproveAction() {
    if (!this.isSecurityDept) { this.showAlert('error', 'Akses Ditolak', 'Hanya department Security yang dapat melakukan check in/out!'); return; }
    this.showWebcam = true;
    setTimeout(() => this.startCamera(), 100);
  }

  async startCamera() {
    try {
      this.webcamError = null;
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' } });
      this.videoStream = stream;
      const videoEl = document.querySelector('video') as HTMLVideoElement;
      if (videoEl) { videoEl.srcObject = stream; this.videoElement = videoEl; }
    } catch { this.webcamError = 'Tidak dapat mengakses kamera. Pastikan izin kamera diaktifkan.'; }
  }

  stopCamera() {
    this.videoStream?.getTracks().forEach(t => t.stop());
    this.videoStream = null;
  }

  capturePhoto() {
    if (!this.videoElement) {
      const videoEl = document.querySelector('video') as HTMLVideoElement;
      if (videoEl) this.videoElement = videoEl;
    }
    if (!this.videoElement) return;
    const canvas = document.createElement('canvas');
    canvas.width = this.videoElement.videoWidth;
    canvas.height = this.videoElement.videoHeight;
    canvas.getContext('2d')?.drawImage(this.videoElement, 0, 0);
    canvas.toBlob(blob => { if (blob) this.capturedImage = { url: URL.createObjectURL(blob), blob }; }, 'image/png');
  }

  retakePhoto() {
    if (this.capturedImage?.url) URL.revokeObjectURL(this.capturedImage.url);
    this.capturedImage = null;
  }

  async confirmPhoto() {
    if (!this.capturedImage) return;
    this.isProcessingWebcam = true;
    try {
      await this.processCheckInOut(this.capturedImage.blob);
      if (this.capturedImage?.url) URL.revokeObjectURL(this.capturedImage.url);
      this.capturedImage = null;
      this.stopCamera();
      this.showWebcam = false;
    } catch { this.showAlert('error', 'Error', 'Gagal memproses foto.'); }
    finally { this.isProcessingWebcam = false; }
  }

  handleWebcamClose() {
    if (this.capturedImage?.url) URL.revokeObjectURL(this.capturedImage.url);
    this.capturedImage = null;
    this.stopCamera();
    this.showWebcam = false;
  }

  async processCheckInOut(photoBlob: Blob) {
    if (!this.scannedVisitor || !this.scanAction) return;
    this.processingAction = true;
    try {
      const user = this.auth.getUser();
      if (!user) { this.showAlert('error', 'Error', 'Data pengguna tidak ditemukan!'); return; }
      const securityData = `${user.nik} - ${user.name}`;
      const formData = new FormData();
      formData.append('photo', photoBlob, `${this.scannedVisitor.id}_${this.scanAction}_${Date.now()}.png`);
      const r = await this.http.put<any>(`${API}/request-visit/update-date?id=${this.scannedVisitor.id}&type=${this.scanAction}&security=${encodeURIComponent(securityData)}`, formData).toPromise();
      if (r.success) {
        this.showAlert('success', 'Berhasil', r.message);
        this.handleCloseModal();
        this.fetchVisitors(1, false);
      } else { this.showAlert('error', 'Gagal', r.message || 'Gagal melakukan update!'); }
    } catch (e: any) { this.showAlert('error', 'Error', e?.error?.message || 'Terjadi kesalahan saat update!'); }
    finally { this.processingAction = false; }
  }

  handleCloseModal() {
    if (this.processingAction) return;
    this.showScanModal = false;
    this.showWebcam = false;
    this.scannedVisitor = null;
    this.scanAction = null;
    this.capturedImage = null;
    this.stopCamera();
  }

  openDeleteConfirm(visitor: any) { this.visitorToDelete = visitor; this.deleteConfirmOpen = true; }

  async confirmDelete() {
    if (!this.visitorToDelete) return;
    this.deleting = true;
    try {
      const r = await this.http.delete<any>(`${API}/request-visit/${this.visitorToDelete.id}`).toPromise();
      if (r.success) {
        this.showAlert('success', 'Berhasil', 'Data visitor berhasil dihapus');
        this.deleteConfirmOpen = false;
        this.visitorToDelete = null;
        this.fetchVisitors(1, false);
      } else { this.showAlert('error', 'Gagal', r.message || 'Gagal menghapus data'); }
    } catch { this.showAlert('error', 'Error', 'Gagal menghapus data'); }
    finally { this.deleting = false; }
  }

  openPhotoPreview(path: string, title: string) {
    let cleanPath = path;
    if (path.startsWith('data/img/')) cleanPath = path.replace('data/img/', '');
    this.photoPreview = { isOpen: true, url: `${API.replace('/api', '')}/data/img/${cleanPath}`, title };
  }

  handleImgError(e: Event) { (e.target as HTMLImageElement).src = ''; }

  fetchVisitors(page = 1, loadMore = false) {
    if (loadMore) this.loadingMore = true;
    else this.loading = true;
    this.error = null;

    this.http.post<any>(`${API}/request-visit-paginated`, { search: this.filterText, status: this.statusFilter || undefined, page, limit: 20 }).subscribe({
      next: r => {
        if (r.success) {
          this.visitors = loadMore ? [...this.visitors, ...r.data] : r.data;
          this.pagination = r.pagination;
        }
        this.loading = false; this.loadingMore = false;
      },
      error: () => { this.error = 'Gagal memuat data. Silakan coba lagi.'; this.loading = false; this.loadingMore = false; }
    });
  }

  loadMore() { if (!this.loadingMore && this.pagination.hasNextPage) this.fetchVisitors(this.pagination.currentPage + 1, true); }
  handleRefresh() { this.filterText = ''; this.statusFilter = ''; this.fetchVisitors(1, false); }

  formatDate(d: string) {
    if (!d) return '-';
    try {
      const date = new Date(d);
      const m = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
      return `${date.getUTCDate().toString().padStart(2,'0')} ${m[date.getUTCMonth()]} ${date.getUTCFullYear()}, ${date.getUTCHours().toString().padStart(2,'0')}:${date.getUTCMinutes().toString().padStart(2,'0')}`;
    } catch { return d; }
  }

  formatDateOnly(d: string) {
    if (!d) return '-';
    try {
      const date = new Date(d);
      const m = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
      return `${date.getUTCDate().toString().padStart(2,'0')} ${m[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
    } catch { return d; }
  }

  getStatusClass(status: string) {
    const s = status?.toLowerCase();
    if (s === 'approve in') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (s === 'pending') return 'bg-amber-50 text-amber-700 border-amber-200';
    if (s === 'approve out') return 'bg-blue-50 text-blue-700 border-blue-200';
    return 'bg-slate-50 text-slate-700 border-slate-200';
  }

  getStatusLabel(status: string) {
    const s = status?.toLowerCase();
    if (s === 'approve in') return 'Approve In';
    if (s === 'pending') return 'Pending';
    if (s === 'approve out') return 'Approve Out';
    return status || 'Unknown';
  }

  showAlert(type: 'success' | 'error', title: string, message: string) {
    this.alert = { isOpen: true, type, title, message };
  }
}
