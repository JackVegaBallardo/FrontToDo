import { Component, OnInit } from '@angular/core';
import { AuthService } from './auth.service';
import { ApiService } from './api.service';
import { CommonModule } from '@angular/common';


@Component({
  selector: 'app-root',
  standalone: true,                    // ← standalone
  imports: [CommonModule], 
  templateUrl: './app.html'
})
export class AppComponent implements OnInit {
  loading = false;
  result: string | null = null;
  error: string | null = null;

  constructor(private auth: AuthService, private api: ApiService) {}

  ngOnInit(): void {
    this.auth.init().catch(err => console.error('KC init error', err));
  }

  onLogin()    { this.auth.login(); }
  onRegister() { this.auth.register(); }
  onLogout()   { this.auth.logout(); }

  isAuth()     { return this.auth.isAuthenticated(); }
  username()   { return this.auth.getUsername() ?? '(sin usuario)'; }

  callHello() {
    this.loading = true;
    this.result = this.error = null;
    this.api.hello().subscribe({
      next: (r) => { this.result = r; this.loading = false; },
      error: (e) => { this.error = e?.message ?? JSON.stringify(e); this.loading = false; }
    });
  }
}
