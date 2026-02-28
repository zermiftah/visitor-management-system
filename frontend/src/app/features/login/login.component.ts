import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { AlertComponent } from '../../shared/components/alert/alert.component';

interface Employee {
  EMPNO: string;
  NAME: string;
  DEPT_NAME: string;
}

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, AlertComponent],
  template: `
    <div class="min-h-screen bg-zinc-950 relative overflow-hidden">
      <app-alert [isOpen]="alert.isOpen" [type]="alert.type" [title]="alert.title" [message]="alert.message" (close)="alert.isOpen = false"></app-alert>

      <!-- Gradient Overlay -->
      <div class="absolute inset-0 bg-gradient-to-br from-zinc-950/98 via-zinc-900/95 to-zinc-950/90"></div>
      <div class="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-orange-950/20 via-transparent to-transparent"></div>
      <div class="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:4rem_4rem]"></div>

      <div class="relative z-10 min-h-screen flex items-center justify-center px-4 py-6 sm:py-8 sm:px-6 lg:px-8">
        <div class="w-full max-w-full px-4 sm:px-8 md:px-16 lg:px-24 xl:px-32">
          <div class="grid lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 xl:gap-16 items-center">

            <!-- Left Section -->
            <div class="lg:col-span-7 space-y-6 sm:space-y-8 lg:space-y-10">
              <div class="space-y-4 sm:space-y-6">
                <div class="inline-flex items-center space-x-2 sm:space-x-3 px-3 sm:px-4 py-1.5 sm:py-2 bg-white/5 backdrop-blur-sm border border-white/10 rounded-full">
                  <div class="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></div>
                  <span class="text-xs sm:text-sm font-medium text-zinc-300">Secure Access Portal</span>
                </div>

                <div>
                  <h1 class="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold text-white mb-3 sm:mb-4 leading-tight">
                    Visitor
                    <span class="block text-transparent bg-clip-text bg-gradient-to-r from-orange-400 leading-relaxed to-orange-600">
                      Management System
                    </span>
                  </h1>
                  <p class="text-base sm:text-lg lg:text-xl text-zinc-400 max-w-2xl leading-relaxed">
                    Streamlined visitor registration and access control system designed for modern workplace security.
                  </p>
                </div>
              </div>

              <!-- Feature Cards -->
              <div class="hidden sm:grid sm:grid-cols-2 gap-3 sm:gap-4 lg:gap-5">
                <div *ngFor="let f of features" class="group bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-4 sm:p-5 hover:bg-white/10 hover:border-orange-500/30 transition-all duration-300">
                  <div class="flex items-start space-x-3 sm:space-x-4">
                    <div class="flex-shrink-0 w-10 h-10 sm:w-11 sm:h-11 bg-gradient-to-br from-orange-500/20 to-orange-600/10 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <svg class="w-5 h-5 sm:w-6 sm:h-6 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" [attr.d]="f.icon"/>
                      </svg>
                    </div>
                    <div class="flex-1 min-w-0">
                      <h3 class="text-sm sm:text-base text-white font-semibold mb-1">{{ f.title }}</h3>
                      <p class="text-xs sm:text-sm text-zinc-400">{{ f.desc }}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Right Section - Login Form -->
            <div class="lg:col-span-5">
              <div class="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5 sm:p-6 md:p-8 shadow-2xl">
                <div class="mb-6 sm:mb-8">
                  <h2 class="text-xl sm:text-2xl font-bold text-white mb-2">Access Portal</h2>
                  <p class="text-xs sm:text-sm text-zinc-400">Select your role to continue</p>
                </div>

                <!-- Role Selection -->
                <div class="grid grid-cols-5 gap-2 sm:gap-3 mb-6 sm:mb-8">
                  <button *ngFor="let r of roles" (click)="handleRoleChange(r.value)"
                    [class]="'relative p-3 sm:p-4 rounded-xl border-2 transition-all duration-300 ' + (loginData.role === r.value ? 'border-orange-500 bg-gradient-to-br from-orange-500/10 to-orange-600/5 shadow-lg shadow-orange-500/20' : 'border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10')">
                    <svg [class]="'w-5 h-5 sm:w-7 sm:h-7 mx-auto mb-1 sm:mb-1.5 transition-colors ' + (loginData.role === r.value ? 'text-orange-400' : 'text-zinc-400')" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" [attr.d]="r.icon"/>
                    </svg>
                    <div [class]="'text-[10px] sm:text-xs font-semibold transition-colors ' + (loginData.role === r.value ? 'text-orange-400' : 'text-zinc-300')">
                      {{ r.label }}
                    </div>
                    <div *ngIf="loginData.role === r.value" class="absolute top-1.5 right-1.5">
                      <svg class="w-3.5 h-3.5 sm:w-4 sm:h-4 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                      </svg>
                    </div>
                  </button>
                </div>

                <!-- Login Form -->
                <form *ngIf="loginData.role !== 'visitor'" (ngSubmit)="handleLogin()" class="space-y-4 sm:space-y-5">

                  <!-- Password Field -->
                  <div *ngIf="loginData.role === 'security' || loginData.role === 'Super Admin' || loginData.role === 'General Affair'">
                    <label class="block text-xs sm:text-sm font-medium text-zinc-300 mb-2">
                      {{ loginData.role === 'security' ? 'Security Password' : loginData.role === 'Super Admin' ? 'Super Admin Password' : 'General Affair Password' }}
                    </label>
                    <div class="relative">
                      <svg class="absolute left-3 sm:left-3.5 top-1/2 transform -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-zinc-400 pointer-events-none z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
                      </svg>
                      <input [type]="showPassword ? 'text' : 'password'" [(ngModel)]="password" name="password"
                        class="w-full pl-10 sm:pl-11 pr-10 sm:pr-11 py-2.5 sm:py-3 text-sm sm:text-base bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500/40 focus:bg-white/10 transition-all duration-300 hover:border-white/20"
                        placeholder="Enter your password"/>
                      <button type="button" (click)="showPassword = !showPassword" class="absolute right-3 sm:right-3.5 top-1/2 transform -translate-y-1/2 text-zinc-400 hover:text-zinc-200 z-10">
                        <svg class="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" [attr.d]="showPassword ? 'M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21' : 'M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z'"/>
                        </svg>
                      </button>
                    </div>
                  </div>

                  <!-- Loading indicator -->
                  <div *ngIf="(loginData.role === 'security' || loginData.role === 'admin_dept') && loadingEmployees" class="bg-orange-500/10 border border-orange-500/20 rounded-lg p-3">
                    <div class="flex items-center gap-3">
                      <div class="animate-spin rounded-full h-5 w-5 border-2 border-orange-400 border-t-transparent"></div>
                      <p class="text-orange-400 text-sm font-medium">Loading {{ loginData.role === 'security' ? 'security' : 'department' }} employees...</p>
                    </div>
                  </div>

                  <!-- Employee Search -->
                  <div *ngIf="loginData.role === 'security' || loginData.role === 'admin_dept'">
                    <label class="block text-xs sm:text-sm font-medium text-zinc-300 mb-2">Employee Search</label>
                    <div class="relative">
                      <svg class="absolute left-3.5 top-1/2 transform -translate-y-1/2 w-5 h-5 text-zinc-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
                      </svg>
                      <input type="text" [value]="selectedEmployee ? selectedEmployee.EMPNO + ' - ' + selectedEmployee.NAME : searchTerm"
                        (input)="onSearchInput($event)" (focus)="searchOpen = true"
                        [placeholder]="loadingEmployees ? 'Loading employees...' : 'Search by NIK or Name...'"
                        [disabled]="loadingEmployees"
                        class="w-full pl-11 pr-10 py-3 bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500/40 focus:bg-white/10 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed hover:border-white/20"/>
                      <button *ngIf="selectedEmployee" type="button" (click)="clearEmployee()" class="absolute right-3 top-1/2 transform -translate-y-1/2 text-zinc-400 hover:text-zinc-200">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
                      </button>
                    </div>

                    <!-- Dropdown -->
                    <div *ngIf="searchOpen && !selectedEmployee && filteredEmployees.length > 0" class="absolute z-50 w-80 mt-2 bg-zinc-900/95 backdrop-blur-xl border border-white/10 rounded-lg shadow-2xl max-h-64 overflow-auto">
                      <div *ngFor="let emp of filteredEmployees" (click)="selectEmployee(emp)" class="p-3.5 hover:bg-white/5 cursor-pointer border-b border-white/5 last:border-b-0 transition-colors">
                        <div class="font-medium text-white text-sm">{{ emp.EMPNO }}</div>
                        <div class="text-sm text-zinc-300 mt-0.5">{{ emp.NAME }}</div>
                        <div class="text-xs text-zinc-400 mt-0.5">{{ emp.DEPT_NAME }}</div>
                      </div>
                    </div>
                    <div class="fixed inset-0 z-40" *ngIf="searchOpen" (click)="searchOpen = false"></div>

                    <!-- Selected Employee info -->
                    <div *ngIf="selectedEmployee" class="mt-2 p-3 bg-white/5 border border-white/10 rounded-lg">
                      <div class="text-xs text-zinc-400 mb-1">Selected Employee:</div>
                      <div class="text-sm text-white font-medium">{{ selectedEmployee.NAME }}</div>
                      <div class="text-xs text-zinc-400">{{ selectedEmployee.EMPNO }}</div>
                      <div class="text-xs text-zinc-500">{{ selectedEmployee.DEPT_NAME }}</div>
                    </div>
                  </div>

                  <!-- Info message for Super Admin / GA -->
                  <div *ngIf="loginData.role === 'Super Admin' || loginData.role === 'General Affair'" class="bg-blue-500/10 border border-blue-500/20 rounded-lg p-3">
                    <div class="flex items-start gap-3">
                      <svg class="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                      </svg>
                      <div>
                        <p class="text-blue-400 text-sm font-medium">{{ loginData.role === 'Super Admin' ? 'Super Admin Access' : 'General Affair Access' }}</p>
                        <p class="text-blue-300/80 text-xs mt-1">{{ loginData.role === 'Super Admin' ? 'Full system access with administrative privileges.' : 'Access to visitor management and facility operations.' }}</p>
                      </div>
                    </div>
                  </div>

                  <!-- Buttons -->
                  <div class="space-y-2.5 sm:space-y-3 pt-2">
                    <button type="submit" [disabled]="loading || loadingEmployees"
                      class="w-full py-2.5 sm:py-3 px-4 sm:px-6 text-sm sm:text-base bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-semibold rounded-lg transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:ring-offset-2 focus:ring-offset-zinc-900 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-lg shadow-orange-500/20 flex items-center justify-center">
                      <div *ngIf="loading" class="flex items-center">
                        <div class="animate-spin -ml-1 mr-3 h-4 w-4 sm:h-5 sm:w-5 border-2 border-white border-t-transparent rounded-full"></div>
                        Signing in...
                      </div>
                      <div *ngIf="!loading" class="flex items-center">
                        <span>Sign In</span>
                        <svg class="w-4 h-4 sm:w-5 sm:h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/>
                        </svg>
                      </div>
                    </button>
                    <button type="button" (click)="handleReset()" [disabled]="loading || loadingEmployees"
                      class="w-full py-2.5 sm:py-3 px-4 sm:px-6 text-sm sm:text-base bg-white/5 border border-white/10 text-zinc-300 font-medium rounded-lg hover:bg-white/10 hover:border-white/20 transition-all duration-300 disabled:opacity-50">
                      Reset Form
                    </button>
                  </div>
                </form>

                <div class="mt-6 sm:mt-8 pt-5 sm:pt-6 border-t border-white/10">
                  <p class="text-center text-[10px] sm:text-xs text-zinc-500">© 2025 Visitor Management System. All rights reserved.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class LoginComponent implements OnInit, OnDestroy {
  loginData = { nik: '', name: '', dept: '', role: 'security' };
  password = '';
  showPassword = false;
  loading = false;
  loadingEmployees = false;
  searchTerm = '';
  searchOpen = false;
  selectedEmployee: Employee | null = null;
  filteredEmployees: Employee[] = [];
  securityEmployees: Employee[] = [];
  departmentEmployees: Employee[] = [];
  alert = { isOpen: false, type: 'success' as 'success' | 'error', title: '', message: '' };

  roles = [
    { value: 'security', label: 'Security', icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z' },
    { value: 'admin_dept', label: 'Admin Dept', icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4' },
    { value: 'visitor', label: 'Visitor', icon: 'M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2' },
    { value: 'Super Admin', label: 'Super Admin', icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z' },
    { value: 'General Affair', label: 'General Affair', icon: 'M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z' },
  ];

  features = [
    { title: 'Quick Registration', desc: 'Fast and efficient visitor check-in process', icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z' },
    { title: 'Security Control', desc: 'Enhanced security monitoring and tracking', icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z' },
    { title: 'Real-Time Updates', desc: 'Live visitor status and notifications', icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' },
    { title: 'Access Management', desc: 'Streamlined approval workflow system', icon: 'M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2' },
  ];

  constructor(private router: Router, private http: HttpClient) {}

  ngOnInit() {
    this.loadSecurityEmployees();
  }

  ngOnDestroy() {}

  handleRoleChange(role: string) {
    this.loginData.role = role;
    this.loginData.dept = role === 'security' ? 'Security' : '';
    this.password = '';
    this.selectedEmployee = null;
    this.searchTerm = '';

    if (role === 'visitor') {
      localStorage.setItem('userAuth', JSON.stringify({ nik: 'Visitor', name: 'Visitor', dept: 'Visitor', role: 'visitor' }));
      this.router.navigate(['/visitor-request-form']);
    } else if (role === 'security') {
      this.loadSecurityEmployees();
    } else if (role === 'admin_dept') {
      this.loadDeptEmployees();
    }
  }

  loadSecurityEmployees() {
    this.loadingEmployees = true;
    this.http.get<any>('http://172.16.200.26:5002/api/security').subscribe({
      next: (result) => {
        if (result.success) {
          this.securityEmployees = result.data.map((item: any) => ({
            EMPNO: String(item.nik), NAME: item.nama, DEPT_NAME: 'Security'
          }));
        }
        this.loadingEmployees = false;
      },
      error: () => { this.loadingEmployees = false; }
    });
  }

  loadDeptEmployees() {
    this.loadingEmployees = true;
    this.http.get<any>('http://172.16.200.26:5002/api/department').subscribe({
      next: (result) => {
        if (result.success) {
          this.departmentEmployees = result.data.map((item: any) => ({
            EMPNO: String(item.nik), NAME: item.nama, DEPT_NAME: item.dept
          }));
        }
        this.loadingEmployees = false;
      },
      error: () => { this.loadingEmployees = false; }
    });
  }

  get currentEmployees(): Employee[] {
    return this.loginData.role === 'security' ? this.securityEmployees : this.departmentEmployees;
  }

  onSearchInput(event: Event) {
    const val = (event.target as HTMLInputElement).value;
    this.searchTerm = val;
    this.selectedEmployee = null;
    this.searchOpen = true;
    if (val.length >= 2) {
      const lower = val.toLowerCase();
      this.filteredEmployees = this.currentEmployees.filter(e =>
        e.EMPNO.toLowerCase().includes(lower) || e.NAME.toLowerCase().includes(lower)
      );
    } else {
      this.filteredEmployees = [];
    }
  }

  selectEmployee(emp: Employee) {
    this.selectedEmployee = emp;
    this.loginData.nik = emp.EMPNO;
    this.loginData.name = emp.NAME;
    this.loginData.dept = emp.DEPT_NAME;
    this.searchOpen = false;
    this.filteredEmployees = [];
  }

  clearEmployee() {
    this.selectedEmployee = null;
    this.loginData.nik = '';
    this.loginData.name = '';
    this.loginData.dept = this.loginData.role === 'security' ? 'Security' : '';
    this.searchTerm = '';
  }

  handleLogin() {
    const role = this.loginData.role;

    if (role === 'Super Admin' && this.password !== 'itganteng') {
      this.showAlert('error', 'Authentication Failed', 'Incorrect password for Super Admin access.');
      return;
    }
    if (role === 'General Affair' && this.password !== 'itsecure_ga113') {
      this.showAlert('error', 'Authentication Failed', 'Incorrect password for General Affair access.');
      return;
    }
    if (role === 'security' && this.password !== 'itsecure_security112') {
      this.showAlert('error', 'Authentication Failed', 'Incorrect password for Security access.');
      return;
    }
    if ((role === 'security' || role === 'admin_dept') && (!this.loginData.nik || !this.loginData.name)) {
      this.showAlert('error', 'Incomplete Information', 'Please select an employee from the search results.');
      return;
    }

    this.loading = true;
    localStorage.setItem('userAuth', JSON.stringify({
      nik: this.loginData.nik, name: this.loginData.name, dept: this.loginData.dept, role
    }));
    setTimeout(() => {
      this.loading = false;
      this.router.navigate(['/dashboard-visitor']);
    }, 500);
  }

  handleReset() {
    this.password = '';
    this.selectedEmployee = null;
    this.searchTerm = '';
    this.loginData = { nik: '', name: '', dept: this.loginData.role === 'security' ? 'Security' : '', role: this.loginData.role };
    this.showAlert('success', 'Form Reset', 'All form fields have been cleared successfully.');
  }

  showAlert(type: 'success' | 'error', title: string, message: string) {
    this.alert = { isOpen: true, type, title, message };
  }
}
