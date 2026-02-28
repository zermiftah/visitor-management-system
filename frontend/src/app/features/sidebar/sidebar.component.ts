import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../core/auth.service';

const navItems = [
  { name: 'Dashboard', path: '/dashboard-visitor', desc: 'Summary, statistics & monitoring', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' },
  { name: 'Visitor Request Form', path: '/visitor-request-form-security', desc: 'Submit new visitor request form', icon: 'M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z' },
  { name: 'Visitor List', path: '/visitor-list', desc: 'Manage all visitor registrations & activities', icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z' },
  { name: 'Department', path: '/department-list', desc: 'Manage departments & responsible persons', icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4' },
  { name: 'Security', path: '/security-list', desc: 'Manage security officers and verifications', icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z' },
];

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <!-- Mobile menu button -->
    <div class="xl:hidden fixed top-4 left-4 z-40">
      <button (click)="sidebarOpen = true" class="p-2.5 rounded-xl bg-white/80 backdrop-blur-sm shadow-lg border border-gray-200/50 text-gray-700 hover:bg-white hover:shadow-xl transition-all duration-200">
        <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>
        </svg>
      </button>
    </div>

    <!-- Mobile Sidebar Overlay -->
    <div *ngIf="sidebarOpen" class="relative z-50 xl:hidden">
      <div class="fixed inset-0 bg-black/40 backdrop-blur-sm" (click)="sidebarOpen = false"></div>
      <div class="fixed inset-0 flex">
        <div class="relative mr-16 flex w-full max-w-xs flex-1">
          <div class="flex grow flex-col gap-y-5 overflow-y-auto bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950 px-6 pb-4 backdrop-blur-xl relative">
            <div class="flex h-20 shrink-0 items-center justify-between pt-4 relative z-10">
              <span class="text-white font-bold text-lg">VMS</span>
              <button (click)="sidebarOpen = false" class="p-2 rounded-lg bg-zinc-700/50 text-zinc-300 hover:text-white">
                <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
              </button>
            </div>
            <nav class="flex flex-1 flex-col relative z-10">
              <ul class="flex flex-1 flex-col gap-y-2">
                <li *ngFor="let item of navItems">
                  <button (click)="navigate(item.path)"
                    [class]="'group relative flex items-center gap-3 rounded-xl p-3.5 text-sm font-medium transition-all duration-200 w-full ' + (currentPath === item.path ? 'bg-gradient-to-r from-red-500/20 to-red-600/20 text-red-300 shadow-lg border border-red-500/30' : 'text-zinc-300 hover:text-white hover:bg-zinc-700/50')">
                    <svg class="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" [attr.d]="item.icon"/>
                    </svg>
                    <span class="flex-1 text-left">{{ item.name }}</span>
                  </button>
                </li>
              </ul>
            </nav>
            <div class="border-t border-zinc-800 pt-4 relative z-10">
              <button (click)="logout()" class="w-full flex items-center gap-3 p-3 rounded-2xl bg-zinc-700/30 hover:bg-zinc-600/40 transition-all duration-300 text-white hover:text-red-300">
                <div class="h-10 w-10 rounded-xl bg-zinc-600 flex items-center justify-center">
                  <span class="text-white font-bold text-sm">{{ userInitial }}</span>
                </div>
                <div class="flex-1 min-w-0 text-left">
                  <p class="text-white font-semibold text-sm truncate">{{ userName }}</p>
                  <p class="text-zinc-400 text-xs capitalize">{{ userRole }}</p>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Desktop Navbar -->
    <nav class="hidden xl:block" [class]="'fixed top-0 right-0 z-10 bg-white/80 backdrop-blur-xl border-b border-gray-200/50 shadow-lg transition-all duration-500 ease-in-out ' + (collapsed ? 'left-20' : 'left-72')">
      <div class="flex items-center justify-between px-6 py-4">
        <div class="flex items-center gap-4">
          <button (click)="toggleCollapsed()" class="group relative p-2.5 text-gray-800">
            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>
            </svg>
          </button>
          <div>
            <h1 class="text-xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">{{ currentPageTitle }}</h1>
            <p class="text-sm text-gray-500">Management System</p>
          </div>
        </div>
        <div class="flex items-center gap-3">
          <button class="relative p-2.5 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors duration-200">
            <svg class="h-5 w-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>
            </svg>
          </button>
          <button (click)="logout()" class="flex items-center gap-3 p-2 rounded-xl hover:bg-gray-50 transition-colors duration-200">
            <div class="h-8 w-8 rounded-lg bg-zinc-700 flex items-center justify-center">
              <span class="text-white font-bold text-sm">{{ userInitial }}</span>
            </div>
            <div class="hidden sm:block text-left">
              <p class="text-sm font-semibold text-gray-800">{{ userName }}</p>
              <p class="text-xs text-gray-500 capitalize">{{ userRole }}</p>
            </div>
          </button>
        </div>
      </div>
    </nav>

    <!-- Desktop Sidebar -->
    <div [class]="'hidden xl:fixed xl:inset-y-0 xl:left-0 xl:z-50 xl:flex xl:flex-col transition-all duration-500 ease-in-out ' + (collapsed ? 'xl:w-20' : 'xl:w-72')">
      <div class="flex grow flex-col overflow-y-auto bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950 backdrop-blur-xl shadow-2xl relative">
        <div class="absolute inset-0 bg-zinc-950/80 pointer-events-none"></div>
        <div class="relative z-10 flex flex-col h-full">
          <div class="h-1 bg-gradient-to-r from-red-700 via-red-400 to-red-800"></div>

          <div class="p-6 border-b border-zinc-800/50">
            <div class="flex items-center justify-center">
              <span *ngIf="collapsed" class="text-white font-bold text-xl">VM</span>
              <span *ngIf="!collapsed" class="text-white font-bold text-2xl tracking-wide">VMS</span>
            </div>
          </div>

          <nav class="flex-1 px-4 py-6 space-y-2">
            <div *ngFor="let item of navItems; let i = index" class="relative group">
              <button (click)="navigate(item.path)" (mouseenter)="hoveredIndex = i" (mouseleave)="hoveredIndex = -1"
                [class]="'relative flex items-center w-full rounded-2xl p-4 text-left transition-all duration-300 overflow-hidden ' + (currentPath === item.path ? 'bg-gradient-to-r from-red-800/20 to-red-600/10 text-red-300 shadow-lg border border-red-500/30' : 'text-zinc-300 hover:text-white hover:bg-zinc-700/30') + (collapsed ? ' justify-center' : '')">
                <svg [class]="'h-6 w-6 transition-all duration-300 ' + (currentPath === item.path ? 'text-red-400 drop-shadow-sm' : '') + (collapsed ? ' mx-0' : ' mr-4')" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" [attr.d]="item.icon"/>
                </svg>
                <div *ngIf="!collapsed" class="flex-1">
                  <p class="font-semibold text-sm">{{ item.name }}</p>
                  <p class="text-xs text-zinc-400 mt-0.5">{{ item.desc }}</p>
                </div>
              </button>
              <!-- Tooltip -->
              <div *ngIf="collapsed && hoveredIndex === i" class="absolute left-full ml-4 top-1/2 -translate-y-1/2 z-10 whitespace-nowrap">
                <div class="bg-zinc-800 text-white px-4 py-3 rounded-xl shadow-2xl border border-zinc-600">
                  <p class="font-semibold text-sm">{{ item.name }}</p>
                  <p class="text-xs text-zinc-300 mt-1">{{ item.desc }}</p>
                </div>
              </div>
            </div>
          </nav>

          <div class="p-4 border-t border-zinc-800/50">
            <button (click)="logout()" [class]="'w-full flex items-center gap-3 p-3 rounded-2xl bg-zinc-700/30 hover:bg-zinc-600/40 transition-all duration-300 text-white hover:text-red-300 ' + (collapsed ? 'justify-center' : '')">
              <div class="h-10 w-10 rounded-xl bg-zinc-600 flex items-center justify-center flex-shrink-0">
                <span class="text-white font-bold text-sm">{{ userInitial }}</span>
              </div>
              <div *ngIf="!collapsed" class="flex-1 min-w-0 text-left">
                <p class="text-white font-semibold text-sm truncate">{{ userName }}</p>
                <p class="text-zinc-400 text-xs capitalize">{{ userRole }}</p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class SidebarComponent implements OnInit {
  navItems = navItems;
  sidebarOpen = false;
  collapsed = false;
  hoveredIndex = -1;
  currentPath = '';
  userName = '';
  userRole = '';
  userInitial = '';

  constructor(private router: Router, private auth: AuthService) {}

  ngOnInit() {
    const user = this.auth.getUser();
    if (!user) { this.router.navigate(['/']); return; }
    this.userName = user.name;
    this.userRole = user.role;
    this.userInitial = user.name?.charAt(0).toUpperCase() || 'U';
    this.currentPath = this.router.url;

    const saved = localStorage.getItem('sidebarCollapsedFI');
    if (saved) this.collapsed = saved === 'true';
  }

  get currentPageTitle(): string {
    const page = navItems.find(n => n.path === this.currentPath);
    return page?.name || 'Admin Dashboard';
  }

  toggleCollapsed() {
    this.collapsed = !this.collapsed;
    localStorage.setItem('sidebarCollapsedFI', this.collapsed.toString());
    window.dispatchEvent(new CustomEvent('sidebarToggle', { detail: { collapsed: this.collapsed } }));
  }

  navigate(path: string) {
    this.router.navigate([path]);
    this.sidebarOpen = false;
    this.currentPath = path;
  }

  logout() { this.auth.logout(); }
}
