import { Injectable } from '@angular/core';
import { Router } from '@angular/router';

export interface UserAuth {
  nik: string;
  name: string;
  dept: string;
  role: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  constructor(private router: Router) {}

  getUser(): UserAuth | null {
    try {
      const data = localStorage.getItem('userAuth');
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }

  setUser(user: UserAuth) {
    localStorage.setItem('userAuth', JSON.stringify(user));
  }

  logout() {
    localStorage.removeItem('userAuth');
    this.router.navigate(['/']);
  }

  isSecurityDept(): boolean {
    const user = this.getUser();
    return user?.dept?.toLowerCase() === 'security';
  }

  isSuperAdmin(): boolean {
    const user = this.getUser();
    return user?.role?.toLowerCase() === 'super admin';
  }
}
