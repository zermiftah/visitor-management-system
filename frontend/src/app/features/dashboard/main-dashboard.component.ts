import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { SidebarComponent } from '../sidebar/sidebar.component';

const API = 'http://172.16.200.26:5002/api';

@Component({
  selector: 'app-main-dashboard',
  standalone: true,
  imports: [CommonModule, SidebarComponent],
  template: `
    <app-sidebar></app-sidebar>
    <main [class]="'transition-all duration-500 ease-in-out bg-zinc-950 min-h-screen ' + (sidebarCollapsed ? 'xl:ml-20' : 'xl:ml-72') + ' pt-20 xl:pt-3'">
      <div class="p-4 md:p-6">

        <!-- Filter -->
        <div class="sticky top-24 z-20 bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-900 rounded-xl shadow-xl border border-zinc-700/50 p-4 mb-4">
          <div class="flex flex-wrap items-center gap-4 justify-between">
            <div class="flex items-center gap-2">
              <svg class="w-5 h-5 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
              </svg>
              <span class="text-sm font-semibold text-zinc-300">Filter Periode:</span>
              <div class="flex gap-2">
                <button *ngFor="let f of filterOptions" (click)="setFilter(f.value)"
                  [class]="'px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ' + (filter === f.value ? 'bg-orange-600 text-white shadow-lg shadow-orange-500/50' : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700 border border-zinc-700')">
                  {{ f.label }}
                </button>
              </div>
            </div>
            <button (click)="refreshData()" class="p-2 hover:bg-zinc-800 rounded-lg transition-colors border border-zinc-700">
              <svg class="w-5 h-5 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
              </svg>
            </button>
          </div>
        </div>

        <!-- Stats Cards -->
        <div class="grid grid-cols-1 md:grid-cols-6 gap-3 mb-4">
          <div *ngFor="let card of statsCards" class="group relative bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-900 rounded-xl shadow-xl border border-zinc-700/50 overflow-hidden hover:border-zinc-600 transition-all duration-500">
            <div class="relative p-3">
              <svg [class]="'w-6 h-6 mb-1 ' + card.iconColor" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" [attr.d]="card.icon"/>
              </svg>
              <div class="text-2xl font-bold text-white truncate">{{ card.value }}</div>
              <div class="text-zinc-400 font-medium text-xs">{{ card.label }}</div>
            </div>
            <div [class]="'h-1 bg-gradient-to-r transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ' + card.barColor"></div>
          </div>
        </div>

        <!-- Charts Grid -->
        <div class="space-y-4">
          <!-- Active & Request Visitor -->
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div class="relative bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-900 rounded-xl shadow-xl border border-zinc-700/50 overflow-hidden">
              <div class="relative p-6">
                <div class="flex items-center justify-between mb-4">
                  <div class="flex items-center space-x-2">
                    <div class="h-8 w-8 rounded-lg bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center">
                      <svg class="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
                      </svg>
                    </div>
                    <div>
                      <h3 class="text-base font-bold text-white">Active Visitor</h3>
                      <p class="text-xs text-zinc-400">Grafik pengunjung aktif</p>
                    </div>
                  </div>
                  <div class="flex gap-2">
                    <button (click)="inViewMode = 'chart'" [class]="'px-3 py-1.5 rounded-lg text-xs font-medium transition-all ' + (inViewMode === 'chart' ? 'bg-purple-600 text-white' : 'bg-zinc-800 text-zinc-400')">Chart</button>
                    <button (click)="inViewMode = 'table'" [class]="'px-3 py-1.5 rounded-lg text-xs font-medium transition-all ' + (inViewMode === 'table' ? 'bg-purple-600 text-white' : 'bg-zinc-800 text-zinc-400')">Table</button>
                  </div>
                </div>
                <div *ngIf="inLoading" class="flex items-center justify-center py-12">
                  <div class="animate-spin rounded-full h-10 w-10 border-2 border-zinc-700 border-t-purple-500"></div>
                </div>
                <div *ngIf="!inLoading && inViewMode === 'table'" class="overflow-y-auto" style="max-height:300px">
                  <table class="w-full text-sm">
                    <thead class="sticky top-0 bg-zinc-800"><tr class="border-b-2 border-zinc-700"><th class="text-left py-3 px-4 font-bold text-white">Waktu/Tanggal</th><th class="text-right py-3 px-4 font-bold text-white">Jumlah</th></tr></thead>
                    <tbody>
                      <tr *ngFor="let row of inChartData" class="border-b border-zinc-700/50">
                        <td class="py-2 px-4 text-zinc-300 text-xs">{{ row.displayTime }}</td>
                        <td class="py-2 px-4 text-right font-semibold text-white text-xs">{{ row.count }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <div *ngIf="!inLoading && inViewMode === 'chart'" class="text-center text-zinc-500 py-8 text-sm">
                  Chart visualization available — {{ inChartData.length }} data points
                </div>
              </div>
            </div>

            <div class="relative bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-900 rounded-xl shadow-xl border border-zinc-700/50 overflow-hidden">
              <div class="relative p-6">
                <div class="flex items-center justify-between mb-4">
                  <div class="flex items-center space-x-2">
                    <div class="h-8 w-8 rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center">
                      <svg class="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                      </svg>
                    </div>
                    <div>
                      <h3 class="text-base font-bold text-white">Request Visitor</h3>
                      <p class="text-xs text-zinc-400">Grafik permintaan kunjungan</p>
                    </div>
                  </div>
                  <div class="flex gap-2">
                    <button (click)="reqViewMode = 'chart'" [class]="'px-3 py-1.5 rounded-lg text-xs font-medium transition-all ' + (reqViewMode === 'chart' ? 'bg-emerald-600 text-white' : 'bg-zinc-800 text-zinc-400')">Chart</button>
                    <button (click)="reqViewMode = 'table'" [class]="'px-3 py-1.5 rounded-lg text-xs font-medium transition-all ' + (reqViewMode === 'table' ? 'bg-emerald-600 text-white' : 'bg-zinc-800 text-zinc-400')">Table</button>
                  </div>
                </div>
                <div *ngIf="reqLoading" class="flex items-center justify-center py-12">
                  <div class="animate-spin rounded-full h-10 w-10 border-2 border-zinc-700 border-t-emerald-500"></div>
                </div>
                <div *ngIf="!reqLoading && reqViewMode === 'table'" class="overflow-y-auto" style="max-height:300px">
                  <table class="w-full text-sm">
                    <thead class="sticky top-0 bg-zinc-800"><tr class="border-b-2 border-zinc-700"><th class="text-left py-3 px-4 font-bold text-white">Waktu/Tanggal</th><th class="text-right py-3 px-4 font-bold text-white">Jumlah</th></tr></thead>
                    <tbody>
                      <tr *ngFor="let row of reqChartData" class="border-b border-zinc-700/50">
                        <td class="py-2 px-4 text-zinc-300 text-xs">{{ row.displayTime }}</td>
                        <td class="py-2 px-4 text-right font-semibold text-white text-xs">{{ row.count }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <div *ngIf="!reqLoading && reqViewMode === 'chart'" class="text-center text-zinc-500 py-8 text-sm">
                  Chart visualization available — {{ reqChartData.length }} data points
                </div>
              </div>
            </div>
          </div>

          <!-- Visitor by Dept -->
          <div class="relative bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-900 rounded-xl shadow-xl border border-zinc-700/50 overflow-hidden">
            <div class="relative p-6">
              <div class="flex items-center justify-between mb-4">
                <div class="flex items-center space-x-2">
                  <div class="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                    <svg class="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5"/>
                    </svg>
                  </div>
                  <div>
                    <h3 class="text-base font-bold text-white">Visitor by Department</h3>
                    <p class="text-xs text-zinc-400">Distribusi pengunjung per departemen</p>
                  </div>
                </div>
                <div class="flex gap-2">
                  <button (click)="deptViewMode = 'chart'" [class]="'px-3 py-1.5 rounded-lg text-xs font-medium transition-all ' + (deptViewMode === 'chart' ? 'bg-blue-600 text-white' : 'bg-zinc-800 text-zinc-400')">Chart</button>
                  <button (click)="deptViewMode = 'table'" [class]="'px-3 py-1.5 rounded-lg text-xs font-medium transition-all ' + (deptViewMode === 'table' ? 'bg-blue-600 text-white' : 'bg-zinc-800 text-zinc-400')">Table</button>
                </div>
              </div>
              <div *ngIf="deptLoading" class="flex items-center justify-center py-12">
                <div class="animate-spin rounded-full h-10 w-10 border-2 border-zinc-700 border-t-blue-500"></div>
              </div>
              <div *ngIf="!deptLoading && deptViewMode === 'chart'" class="text-center text-zinc-500 py-8 text-sm">
                Chart visualization available — {{ deptChartData.length }} data points
              </div>
              <div *ngIf="!deptLoading && deptViewMode === 'table'" class="overflow-y-auto" style="max-height:400px">
                <table class="w-full text-sm">
                  <thead class="sticky top-0 bg-zinc-800"><tr class="border-b-2 border-zinc-700"><th class="text-left py-3 px-4 font-bold text-white">Department</th><th class="text-right py-3 px-4 font-bold text-white">Jumlah</th></tr></thead>
                  <tbody>
                    <tr *ngFor="let row of deptChartData" class="border-b border-zinc-700/50 hover:bg-zinc-800/50">
                      <td class="py-2 px-4 text-zinc-300 text-xs">{{ row.department }}</td>
                      <td class="py-2 px-4 text-right font-semibold text-white text-xs">{{ row.count }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <!-- Company & Type -->
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div class="relative bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-900 rounded-xl shadow-xl border border-zinc-700/50 overflow-hidden">
              <div class="relative p-6">
                <div class="flex items-center justify-between mb-4">
                  <div class="flex items-center space-x-2">
                    <div class="h-8 w-8 rounded-lg bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center">
                      <svg class="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                      </svg>
                    </div>
                    <div>
                      <h3 class="text-base font-bold text-white">Top Companies</h3>
                      <p class="text-xs text-zinc-400">Perusahaan dengan kunjungan terbanyak</p>
                    </div>
                  </div>
                  <div class="flex gap-2">
                    <button (click)="companyViewMode = 'table'" [class]="'px-3 py-1.5 rounded-lg text-xs font-medium transition-all ' + (companyViewMode === 'table' ? 'bg-orange-600 text-white' : 'bg-zinc-800 text-zinc-400')">Table</button>
                  </div>
                </div>
                <div *ngIf="companyLoading" class="flex items-center justify-center py-12">
                  <div class="animate-spin rounded-full h-10 w-10 border-2 border-zinc-700 border-t-orange-500"></div>
                </div>
                <div *ngIf="!companyLoading" class="overflow-y-auto" style="max-height:300px">
                  <table class="w-full text-sm">
                    <thead class="sticky top-0 bg-zinc-800"><tr class="border-b-2 border-zinc-700"><th class="text-left py-3 px-4 font-bold text-white">Perusahaan</th><th class="text-right py-3 px-4 font-bold text-white">Jumlah</th></tr></thead>
                    <tbody>
                      <tr *ngFor="let row of companyChartData" class="border-b border-zinc-700/50 hover:bg-zinc-800/50">
                        <td class="py-2 px-4 text-zinc-300 text-xs">{{ row.company }}</td>
                        <td class="py-2 px-4 text-right font-semibold text-white text-xs">{{ row.count }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div class="relative bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-900 rounded-xl shadow-xl border border-zinc-700/50 overflow-hidden">
              <div class="relative p-6">
                <div class="flex items-center justify-between mb-4">
                  <div class="flex items-center space-x-2">
                    <div class="h-8 w-8 rounded-lg bg-gradient-to-br from-cyan-500 to-cyan-600 flex items-center justify-center">
                      <svg class="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/>
                      </svg>
                    </div>
                    <div>
                      <h3 class="text-base font-bold text-white">Visitor Type Distribution</h3>
                      <p class="text-xs text-zinc-400">Perbandingan tipe kunjungan</p>
                    </div>
                  </div>
                </div>
                <div *ngIf="typeLoading" class="flex items-center justify-center py-12">
                  <div class="animate-spin rounded-full h-10 w-10 border-2 border-zinc-700 border-t-cyan-500"></div>
                </div>
                <div *ngIf="!typeLoading" class="overflow-y-auto" style="max-height:300px">
                  <table class="w-full text-sm">
                    <thead class="sticky top-0 bg-zinc-800"><tr class="border-b-2 border-zinc-700"><th class="text-left py-3 px-4 font-bold text-white">Tipe</th><th class="text-right py-3 px-4 font-bold text-white">Jumlah</th><th class="text-right py-3 px-4 font-bold text-white">%</th></tr></thead>
                    <tbody>
                      <tr *ngFor="let row of typeChartData" class="border-b border-zinc-700/50 hover:bg-zinc-800/50">
                        <td class="py-2 px-4 text-zinc-300 text-xs">{{ row.name }}</td>
                        <td class="py-2 px-4 text-right font-semibold text-white text-xs">{{ row.value }}</td>
                        <td class="py-2 px-4 text-right text-zinc-400 text-xs">{{ row.percentage }}%</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="mt-4 relative overflow-hidden rounded-xl bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-900 border border-zinc-700/50">
          <div class="px-6 py-4 flex items-center gap-3">
            <div class="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></div>
            <span class="text-zinc-400 text-sm">Dashboard terakhir diperbarui: {{ lastUpdated }}</span>
          </div>
        </div>
      </div>
    </main>
  `
})
export class MainDashboardComponent implements OnInit, OnDestroy {
  filter = 'week';
  filterOptions = [{ value: 'today', label: 'Today' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }];
  sidebarCollapsed = false;
  lastUpdated = new Date().toLocaleString('id-ID');
  private sidebarInterval: any;

  deptLoading = false; deptChartData: { department: string; count: number }[] = []; deptTotalCount = 0; deptTopDept: { name: string; count: number } = { name: '-', count: 0 }; deptViewMode = 'chart';
  inLoading = false; inChartData: { displayTime: string; count: number }[] = []; inTotalCount = 0; inPeakCount = 0; inViewMode = 'chart';
  reqLoading = false; reqChartData: { displayTime: string; count: number }[] = []; reqTotalCount = 0; reqPeakCount = 0; reqViewMode = 'chart';
  companyLoading = false; companyChartData: { company: string; count: number }[] = []; companyViewMode = 'table';
  typeLoading = false; typeChartData: { name: string; value: number; percentage: string }[] = []; typeViewMode = 'table';

  get statsCards() {
    return [
      { label: 'Total Visitor', value: this.deptTotalCount, icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z', iconColor: 'text-blue-400', barColor: 'from-blue-500 to-blue-600' },
      { label: `Top Dept (${this.deptTopDept.count})`, value: this.deptTopDept.name, icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5', iconColor: 'text-emerald-400', barColor: 'from-emerald-500 to-emerald-600' },
      { label: 'Total Active', value: this.inTotalCount, icon: 'M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1', iconColor: 'text-purple-400', barColor: 'from-purple-500 to-purple-600' },
      { label: 'Peak Active', value: this.inPeakCount, icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z', iconColor: 'text-pink-400', barColor: 'from-pink-500 to-pink-600' },
      { label: 'Total Request', value: this.reqTotalCount, icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z', iconColor: 'text-emerald-400', barColor: 'from-emerald-500 to-emerald-600' },
      { label: 'Peak Request', value: this.reqPeakCount, icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z', iconColor: 'text-amber-400', barColor: 'from-amber-500 to-amber-600' },
    ];
  }

  constructor(private http: HttpClient) {}

  ngOnInit() {
    const saved = localStorage.getItem('sidebarCollapsedFI');
    if (saved) this.sidebarCollapsed = saved === 'true';
    this.sidebarInterval = setInterval(() => {
      const s = localStorage.getItem('sidebarCollapsedFI');
      this.sidebarCollapsed = s === 'true';
    }, 100);
    this.fetchAllData();
  }

  ngOnDestroy() { clearInterval(this.sidebarInterval); }

  setFilter(f: string) { this.filter = f; this.fetchAllData(); }
  refreshData() { this.fetchAllData(); }

  getDateRange() {
    const today = new Date();
    const fmt = (d: Date) => d.toISOString().split('T')[0];
    if (this.filter === 'today') { const s = fmt(today); return { startDate: s, endDate: s }; }
    if (this.filter === 'week') {
      const mon = new Date(today); mon.setDate(today.getDate() - today.getDay() + 1);
      const sun = new Date(mon); sun.setDate(mon.getDate() + 6);
      return { startDate: fmt(mon), endDate: fmt(sun) };
    }
    const first = new Date(today.getFullYear(), today.getMonth(), 1);
    return { startDate: fmt(first), endDate: fmt(today) };
  }

  processChartData(data: any[], dateField: string): { displayTime: string; count: number }[] {
    const grouped: Record<string, number> = {};
    data.forEach(item => {
      if (!item[dateField]) return;
      const date = new Date(item[dateField]);
      let key: string;
      if (this.filter === 'today') {
        key = `${date.getUTCHours().toString().padStart(2, '0')}:00`;
      } else {
        key = `${date.getUTCDate().toString().padStart(2, '0')}/${(date.getUTCMonth() + 1).toString().padStart(2, '0')}`;
      }
      grouped[key] = (grouped[key] || 0) + (item.total_visitor_group || 1);
    });
    return Object.entries(grouped).map(([k, v]) => ({ displayTime: k, count: v as number }));
  }

  processDeptData(data: any[]): { department: string; count: number }[] {
    const counts: Record<string, number> = {};
    data.forEach(item => {
      const d = item.dept_dituju || 'Unknown';
      counts[d] = (counts[d] || 0) + (item.total_visitor_group || 1);
    });
    return Object.entries(counts).map(([department, count]) => ({ department, count: count as number })).sort((a, b) => b.count - a.count);
  }

  processCompanyData(data: any[]): { company: string; count: number }[] {
    const counts: Record<string, number> = {};
    data.forEach(item => {
      const c = item.nama_perusahaan || 'Unknown';
      counts[c] = (counts[c] || 0) + (item.total_visitor_group || 1);
    });
    return Object.entries(counts).map(([company, count]) => ({ company, count: count as number })).sort((a, b) => b.count - a.count).slice(0, 10);
  }

  processTypeData(data: any[]): { name: string; value: number; percentage: string }[] {
    const counts: Record<string, number> = {};
    data.forEach(item => {
      const t = item.visit_type || 'Unknown';
      counts[t] = (counts[t] || 0) + (item.total_visitor_group || 1);
    });
    const total = Object.values(counts).reduce((s, v) => s + v, 0);
    return Object.entries(counts).map(([name, value]) => ({ name, value: value as number, percentage: ((value as number / total) * 100).toFixed(1) }));
  }

  async fetchAllData() {
    const { startDate, endDate } = this.getDateRange();
    this.lastUpdated = new Date().toLocaleString('id-ID');

    const payload = { requestStartDate: startDate, requestEndDate: endDate, page: 1, limit: 10000 };

    // Dept & In
    this.deptLoading = true; this.inLoading = true;
    this.http.post<any>(`${API}/visitor-in-paginated`, payload).subscribe({
      next: r => {
        if (r.success) {
          const d = this.processDeptData(r.data);
          this.deptChartData = d;
          this.deptTotalCount = d.reduce((s:any,x:any) => s+x.count, 0);
          this.deptTopDept = d[0] ? { name: d[0].department, count: Number(d[0].count) } : { name: '-', count: 0 };
          const inc = this.processChartData(r.data, 'in_date');
          this.inChartData = inc;
          this.inTotalCount = inc.reduce((s,x) => s+x.count, 0);
          this.inPeakCount = inc.length ? Math.max(...inc.map(x => x.count)) : 0;
        }
        this.deptLoading = false; this.inLoading = false;
      },
      error: () => { this.deptLoading = false; this.inLoading = false; }
    });

    // Request
    this.reqLoading = true; this.companyLoading = true; this.typeLoading = true;
    this.http.post<any>(`${API}/request-visit-paginated`, payload).subscribe({
      next: r => {
        if (r.success) {
          const req = this.processChartData(r.data, 'request_date');
          this.reqChartData = req;
          this.reqTotalCount = req.reduce((s,x) => s+x.count, 0);
          this.reqPeakCount = req.length ? Math.max(...req.map(x => x.count)) : 0;
          this.companyChartData = this.processCompanyData(r.data);
          this.typeChartData = this.processTypeData(r.data);
        }
        this.reqLoading = false; this.companyLoading = false; this.typeLoading = false;
      },
      error: () => { this.reqLoading = false; this.companyLoading = false; this.typeLoading = false; }
    });
  }
}