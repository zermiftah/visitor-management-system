import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

const API = 'http://172.16.200.26:5002/api';

@Component({
  selector: 'app-visitor-request-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <!-- Alert -->
    <div *ngIf="alert.isOpen" class="fixed top-4 right-4 z-50 max-w-md">
      <div [class]="'border rounded-xl shadow-lg p-4 ' + (alert.type === 'success' ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200')">
        <div class="flex items-start gap-3">
          <div class="flex-1">
            <h3 [class]="'font-semibold ' + (alert.type === 'success' ? 'text-green-800' : 'text-red-800')">{{ alert.title }}</h3>
            <p [class]="'text-sm mt-1 ' + (alert.type === 'success' ? 'text-green-600' : 'text-red-600')">{{ alert.message }}</p>
          </div>
          <button (click)="alert.isOpen = false" class="text-gray-400 hover:text-gray-600">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>
      </div>
    </div>

    <!-- Success Page -->
    <div *ngIf="showSuccess && successData" class="min-h-screen bg-gradient-to-br from-gray-50 to-orange-50 flex items-center justify-center p-4">
      <div class="w-full max-w-6xl bg-white rounded-2xl shadow-xl p-8 space-y-6">
        <div class="text-center">
          <h2 class="text-4xl font-bold text-gray-800 mb-3">Request Submitted Successfully!</h2>
          <p class="text-gray-600 text-lg">Your visitor request has been registered</p>
        </div>
        <div class="grid md:grid-cols-2 gap-6">
          <div class="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-6 border border-gray-200">
            <h3 class="text-lg font-semibold text-gray-800 mb-4">Visitor Information</h3>
            <div class="space-y-3">
              <div *ngFor="let info of successInfoItems">
                <p class="text-xs text-gray-500 font-medium">{{ info.label }}</p>
                <p class="text-sm font-semibold text-gray-800">{{ info.value }}</p>
              </div>
            </div>
          </div>
          <div class="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-6 border border-orange-200 flex flex-col">
            <h3 class="text-lg font-semibold text-gray-800 mb-4 text-center">Your Access QR Code</h3>
            <div class="flex-1 flex items-center justify-center bg-white rounded-lg p-4 shadow-inner">
              <img [src]="successData.qr_base64" alt="QR Code" class="w-64 h-64"/>
            </div>
            <p class="text-xs text-gray-600 text-center mt-4">Show this QR code at the security checkpoint</p>
          </div>
        </div>
        <div class="grid sm:grid-cols-2 gap-3">
          <button (click)="downloadBarcode()" class="bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800 text-white py-3 px-6 rounded-xl font-semibold shadow-lg flex items-center justify-center gap-2">
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
            Download Pass
          </button>
          <button (click)="handleNewRequest()" class="bg-white hover:bg-gray-50 text-gray-800 py-3 px-6 rounded-xl font-semibold border-2 border-gray-300">New Request</button>
        </div>
      </div>
    </div>

    <!-- Form -->
    <div *ngIf="!showSuccess" class="min-h-screen bg-gradient-to-br from-gray-50 to-orange-50 flex items-center justify-center p-3 sm:p-4 md:p-6">
      <div class="w-full max-w-4xl bg-white rounded-xl sm:rounded-2xl shadow-xl p-4 sm:p-6 md:p-8 space-y-4 sm:space-y-6">

        <div class="text-center pb-3 sm:pb-4 border-b border-gray-200">
          <h2 class="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-800 mb-1 sm:mb-2">Visitor Request Form</h2>
          <p class="text-sm sm:text-base text-gray-600">Please fill in your information to request visitor access</p>
        </div>

        <div *ngIf="loadingDepartments" class="bg-orange-50 border border-orange-200 rounded-lg sm:rounded-xl p-3 sm:p-4">
          <div class="flex items-center gap-2 sm:gap-3">
            <div class="animate-spin rounded-full h-4 w-4 sm:h-5 sm:w-5 border-b-2 border-orange-600"></div>
            <p class="text-orange-700 text-xs sm:text-sm font-medium">Loading departments...</p>
          </div>
        </div>

        <form (ngSubmit)="handleSubmit()" class="space-y-5 sm:space-y-6">

          <!-- Personal Information -->
          <div class="space-y-4 sm:space-y-5">
            <div class="border-l-4 border-orange-500 pl-3 sm:pl-4">
              <h3 class="text-lg sm:text-xl font-semibold text-gray-800 flex items-center gap-2">
                <svg class="w-4 h-4 sm:w-5 sm:h-5 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
                Personal Information
              </h3>
            </div>
            <div class="grid gap-4 sm:gap-5 md:grid-cols-2">
              <div class="space-y-1.5 sm:space-y-2">
                <label class="block text-xs sm:text-sm font-medium text-gray-700 px-1">NIK <span class="text-red-500">*</span></label>
                <input type="text" [(ngModel)]="formData.nik" name="nik" required class="w-full px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base border border-gray-300 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-orange-400 focus:border-transparent shadow-sm" placeholder="Enter your NIK"/>
              </div>
              <div class="space-y-1.5 sm:space-y-2">
                <label class="block text-xs sm:text-sm font-medium text-gray-700 px-1">Full Name <span class="text-red-500">*</span></label>
                <input type="text" [(ngModel)]="formData.nama" name="nama" required class="w-full px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base border border-gray-300 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-orange-400 focus:border-transparent shadow-sm" placeholder="Enter your full name"/>
              </div>
              <div class="space-y-1.5 sm:space-y-2">
                <label class="block text-xs sm:text-sm font-medium text-gray-700 px-1">Phone Number <span class="text-red-500">*</span></label>
                <input type="tel" [(ngModel)]="formData.no_telp" name="no_telp" required (input)="onPhoneInput($event)" class="w-full px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base border border-gray-300 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-orange-400 focus:border-transparent shadow-sm" placeholder="Enter your phone number"/>
              </div>
              <div class="space-y-1.5 sm:space-y-2">
                <label class="block text-xs sm:text-sm font-medium text-gray-700 px-1">Company Name <span class="text-red-500">*</span></label>
                <input type="text" [(ngModel)]="formData.nama_perusahaan" name="nama_perusahaan" required class="w-full px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base border border-gray-300 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-orange-400 focus:border-transparent shadow-sm" placeholder="Enter your company name"/>
              </div>
              <div class="md:col-span-2 space-y-1.5 sm:space-y-2">
                <label class="block text-xs sm:text-sm font-medium text-gray-700 px-1">Department <span class="text-red-500">*</span></label>
                <input type="text" [(ngModel)]="formData.department" name="department" required class="w-full px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base border border-gray-300 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-orange-400 focus:border-transparent shadow-sm" placeholder="Enter your department"/>
              </div>
            </div>
          </div>

          <div class="border-t border-gray-200"></div>

          <!-- Visit Information -->
          <div class="space-y-4 sm:space-y-5">
            <div class="border-l-4 border-orange-500 pl-3 sm:pl-4">
              <h3 class="text-lg sm:text-xl font-semibold text-gray-800 flex items-center gap-2">
                <svg class="w-4 h-4 sm:w-5 sm:h-5 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                Visit Information
              </h3>
            </div>
            <div class="grid gap-4 sm:gap-5 md:grid-cols-2">
              <div class="space-y-1.5 sm:space-y-2">
                <label class="block text-xs sm:text-sm font-medium text-gray-700 px-1">Visit Date Start <span class="text-red-500">*</span></label>
                <input type="date" [(ngModel)]="formData.date_visit_start" name="date_visit_start" required class="w-full px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base border border-gray-300 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-orange-400 focus:border-transparent shadow-sm"/>
              </div>
              <div class="space-y-1.5 sm:space-y-2">
                <label class="block text-xs sm:text-sm font-medium text-gray-700 px-1">Visit Date End <span class="text-red-500">*</span></label>
                <input type="date" [(ngModel)]="formData.date_visit_end" name="date_visit_end" required class="w-full px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base border border-gray-300 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-orange-400 focus:border-transparent shadow-sm"/>
              </div>
              <div class="space-y-1.5 sm:space-y-2">
                <label class="block text-xs sm:text-sm font-medium text-gray-700 px-1">Visit Type <span class="text-red-500">*</span></label>
                <div class="flex gap-3">
                  <button type="button" (click)="formData.visit_type = 'Individu'" [class]="'flex-1 px-4 py-2.5 sm:py-3 rounded-lg sm:rounded-xl font-medium text-sm sm:text-base transition-all shadow-sm ' + (formData.visit_type === 'Individu' ? 'bg-orange-600 text-white' : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50')">Individu</button>
                  <button type="button" (click)="formData.visit_type = 'Group'" [class]="'flex-1 px-4 py-2.5 sm:py-3 rounded-lg sm:rounded-xl font-medium text-sm sm:text-base transition-all shadow-sm ' + (formData.visit_type === 'Group' ? 'bg-orange-600 text-white' : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50')">Group</button>
                </div>
              </div>
              <div *ngIf="formData.visit_type === 'Group'" class="space-y-1.5 sm:space-y-2">
                <label class="block text-xs sm:text-sm font-medium text-gray-700 px-1">Total Visitors <span class="text-red-500">*</span></label>
                <input type="number" [(ngModel)]="formData.total_visitor_group" name="total_visitor_group" min="2" required class="w-full px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base border border-gray-300 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-orange-400 focus:border-transparent shadow-sm" placeholder="Enter total number of visitors"/>
              </div>
            </div>
          </div>

          <div class="border-t border-gray-200"></div>

          <!-- Vehicle Information -->
          <div class="space-y-4 sm:space-y-5">
            <div class="border-l-4 border-orange-500 pl-3 sm:pl-4">
              <h3 class="text-lg sm:text-xl font-semibold text-gray-800 flex items-center gap-2">
                <svg class="w-4 h-4 sm:w-5 sm:h-5 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"/></svg>
                Vehicle Information (Optional)
              </h3>
            </div>
            <div class="grid gap-4 sm:gap-5 md:grid-cols-2">
              <div class="space-y-1.5 sm:space-y-2">
                <label class="block text-xs sm:text-sm font-medium text-gray-700 px-1">Vehicle Type</label>
                <input type="text" [(ngModel)]="formData.jenis_kendaraan" name="jenis_kendaraan" class="w-full px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base border border-gray-300 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-orange-400 focus:border-transparent shadow-sm" placeholder="e.g., Car, Motorcycle"/>
              </div>
              <div class="space-y-1.5 sm:space-y-2">
                <label class="block text-xs sm:text-sm font-medium text-gray-700 px-1">Vehicle Plate Number</label>
                <input type="text" [(ngModel)]="formData.no_plat" name="no_plat" class="w-full px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base border border-gray-300 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-orange-400 focus:border-transparent shadow-sm" placeholder="Enter vehicle plate number"/>
              </div>
            </div>
          </div>

          <div class="border-t border-gray-200"></div>

          <!-- Visit Details -->
          <div class="space-y-4 sm:space-y-5">
            <div class="border-l-4 border-orange-500 pl-3 sm:pl-4">
              <h3 class="text-lg sm:text-xl font-semibold text-gray-800 flex items-center gap-2">
                <svg class="w-4 h-4 sm:w-5 sm:h-5 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
                Visit Details
              </h3>
            </div>
            <div class="space-y-4 sm:space-y-5">
              <!-- Custom dept select -->
              <div class="space-y-2">
                <label class="block text-xs sm:text-sm font-medium text-gray-700 px-1">Destination Department <span class="text-red-500">*</span></label>
                <div class="relative" #deptDropdown>
                  <button type="button" (click)="deptDropdownOpen = !deptDropdownOpen" [disabled]="loadingDepartments" class="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all bg-white hover:bg-gray-50 shadow-sm text-left flex items-center justify-between cursor-pointer">
                    <span [class]="!formData.dept_dituju ? 'text-gray-500' : 'text-gray-900'">{{ formData.dept_dituju || (loadingDepartments ? 'Loading departments...' : 'Select destination department') }}</span>
                    <svg class="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/></svg>
                  </button>
                  <div *ngIf="deptDropdownOpen" class="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-xl shadow-lg max-h-60 overflow-hidden">
                    <div class="p-3 border-b border-gray-200">
                      <input type="text" [(ngModel)]="deptSearch" name="deptSearch" placeholder="Search..." class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-400 focus:border-transparent" (click)="$event.stopPropagation()"/>
                    </div>
                    <div class="max-h-48 overflow-y-auto">
                      <button *ngFor="let opt of filteredDeptOptions" type="button" (click)="selectDept(opt)"
                        [class]="'w-full px-4 py-3 text-left hover:bg-orange-50 hover:text-orange-700 transition-colors ' + (opt === formData.dept_dituju ? 'bg-orange-50 text-orange-700 font-medium' : 'text-gray-900')">
                        {{ opt }}
                      </button>
                      <div *ngIf="filteredDeptOptions.length === 0" class="px-4 py-3 text-gray-500 text-center text-sm">No options found</div>
                    </div>
                  </div>
                  <div *ngIf="deptDropdownOpen" class="fixed inset-0 z-40" (click)="deptDropdownOpen = false"></div>
                </div>
              </div>

              <div class="space-y-1.5 sm:space-y-2">
                <label class="block text-xs sm:text-sm font-medium text-gray-700 px-1">Person to Meet <span class="text-red-500">*</span></label>
                <input type="text" [(ngModel)]="formData.pic_dituju" name="pic_dituju" required class="w-full px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base border border-gray-300 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-orange-400 focus:border-transparent shadow-sm" placeholder="Name of person to meet"/>
              </div>

              <div class="space-y-1.5 sm:space-y-2">
                <label class="block text-xs sm:text-sm font-medium text-gray-700 px-1">Visit Purpose <span class="text-red-500">*</span></label>
                <textarea [(ngModel)]="formData.keterangan_kunjungan" name="keterangan_kunjungan" required rows="4" class="w-full px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base border border-gray-300 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-orange-400 focus:border-transparent shadow-sm resize-none" placeholder="Describe the purpose of your visit"></textarea>
              </div>
            </div>
          </div>

          <div class="pt-2 sm:pt-4">
            <button type="submit" [disabled]="loading || loadingDepartments" class="w-full bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800 text-white py-3 sm:py-4 px-4 sm:px-6 rounded-lg sm:rounded-xl font-semibold text-sm sm:text-base shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
              <div *ngIf="loading" class="animate-spin rounded-full h-4 w-4 sm:h-5 sm:w-5 border-2 border-white border-t-transparent"></div>
              <svg *ngIf="!loading" class="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              {{ loading ? 'Submitting Request...' : 'Submit Visitor Request' }}
            </button>
            <p class="text-center text-[10px] sm:text-xs text-gray-500 mt-3 sm:mt-4">Fields marked with <span class="text-red-500">*</span> are required</p>
          </div>
        </form>
        <div class="text-center text-[10px] sm:text-xs text-gray-500 pt-3 sm:pt-4 border-t border-gray-200">© 2025 Visitor Management System</div>
      </div>
    </div>
  `
})
export class VisitorRequestFormComponent implements OnInit {
  formData = { nik: '', nama: '', no_telp: '', nama_perusahaan: '', department: '', no_plat: '', jenis_kendaraan: '', dept_dituju: '', pic_dituju: '', keterangan_kunjungan: '', date_visit_start: '', date_visit_end: '', visit_type: 'Individu', total_visitor_group: 1 };
  loading = false;
  loadingDepartments = true;
  showSuccess = false;
  successData: any = null;
  departmentOptions: string[] = [];
  deptSearch = '';
  deptDropdownOpen = false;
  alert = { isOpen: false, type: 'success' as 'success' | 'error', title: '', message: '' };

  get filteredDeptOptions() {
    if (!this.deptSearch) return this.departmentOptions;
    return this.departmentOptions.filter(d => d.toLowerCase().includes(this.deptSearch.toLowerCase()));
  }

  get successInfoItems() {
    if (!this.successData) return [];
    return [
      { label: 'Request ID', value: this.successData.id },
      { label: 'NIK', value: this.successData.nik },
      { label: 'Name', value: this.successData.nama },
      { label: 'Phone', value: this.successData.no_telp },
      { label: 'Company', value: this.successData.nama_perusahaan },
      { label: 'Department', value: this.successData.department },
      { label: 'Destination', value: this.successData.dept_dituju },
      { label: 'Person to Meet', value: this.successData.pic_dituju },
      { label: 'Purpose', value: this.successData.keterangan_kunjungan },
    ];
  }

  constructor(private http: HttpClient) {}

  ngOnInit() { this.loadDepartments(); }

  loadDepartments() {
    this.http.get<any>(`${API}/department`).subscribe({
      next: r => {
        if (r.success) {
          this.departmentOptions = [...new Set<string>(r.data.map((item: any) => item.dept as string))].filter(Boolean).sort();
        }
        this.loadingDepartments = false;
      },
      error: () => this.loadingDepartments = false
    });
  }

  onPhoneInput(e: Event) {
    const val = (e.target as HTMLInputElement).value.replace(/\D/g,'');
    this.formData.no_telp = val;
    (e.target as HTMLInputElement).value = val;
  }

  selectDept(dept: string) {
    this.formData.dept_dituju = dept;
    this.deptDropdownOpen = false;
    this.deptSearch = '';
  }

  async handleSubmit() {
    const f = this.formData;
    if (!f.nik || !f.nama || !f.no_telp || !f.nama_perusahaan || !f.department || !f.dept_dituju || !f.pic_dituju || !f.keterangan_kunjungan || !f.date_visit_start || !f.date_visit_end) {
      this.showAlertFn('error', 'Incomplete Information', 'Please fill in all required fields to continue.');
      return;
    }
    this.loading = true;
    try {
      const r = await this.http.post<any>(`${API}/request-visit`, this.formData).toPromise();
      if (r.success) {
        this.successData = { ...this.formData, id: r.data.id, qr_base64: r.data.qr_base64 };
        this.showSuccess = true;
        // Send WA notification
        await this.sendWhatsApp(this.successData);
      } else { this.showAlertFn('error', 'Request Failed', r.message || 'Failed to submit visitor request.'); }
    } catch { this.showAlertFn('error', 'Connection Error', 'Unable to connect to the server. Please try again.'); }
    finally { this.loading = false; }
  }

  async sendWhatsApp(data: any) {
    try {
      const deptR = await this.http.get<any>(`${API}/department`).toPromise();
      let no_telp_dept = null;
      if (deptR.success) {
        const contact = deptR.data.find((item: any) => item.dept === data.dept_dituju);
        no_telp_dept = contact?.no_hp || null;
      }
      await this.http.post<any>(`${API}/send-visitor-wa`, { id: data.id, no_telp_visitor: data.no_telp, no_telp_dept, visitorData: data }).toPromise();
    } catch {}
  }

  downloadBarcode() {
    if (!this.successData?.qr_base64) return;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    const img = new Image();
    img.onload = () => {
      canvas.width = 420; canvas.height = 747;
      ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, 420, 747);
      ctx.fillStyle = '#1a1a1a'; ctx.font = 'bold 22px Arial'; ctx.textAlign = 'center';
      ctx.fillText('PT. Pratama Abadi Industri', 210, 50);
      ctx.fillStyle = '#6b7280'; ctx.font = '13px Arial';
      ctx.fillText('Visitor Management System', 210, 75);
      const qrX = (420 - 220) / 2;
      ctx.drawImage(img, qrX, 120, 220, 220);
      ctx.fillStyle = '#1a1a1a'; ctx.font = 'bold 16px Arial'; ctx.textAlign = 'left';
      ctx.fillText(this.successData.nama, 50, 380);
      ctx.fillStyle = '#6b7280'; ctx.font = '13px Arial';
      ctx.fillText(this.successData.nama_perusahaan, 50, 400);
      const link = document.createElement('a');
      link.href = canvas.toDataURL('image/png');
      link.download = `visitor_pass_${this.successData.nama.replace(/\s+/g,'_')}.png`;
      link.click();
    };
    img.src = this.successData.qr_base64;
  }

  handleNewRequest() {
    this.showSuccess = false;
    this.successData = null;
    this.formData = { nik: '', nama: '', no_telp: '', nama_perusahaan: '', department: '', no_plat: '', jenis_kendaraan: '', dept_dituju: '', pic_dituju: '', keterangan_kunjungan: '', date_visit_start: '', date_visit_end: '', visit_type: 'Individu', total_visitor_group: 1 };
  }

  showAlertFn(type: 'success' | 'error', title: string, message: string) {
    this.alert = { isOpen: true, type, title, message };
  }
}
