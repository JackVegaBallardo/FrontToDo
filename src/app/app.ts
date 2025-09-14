// app.component.ts
import { Component, OnInit } from '@angular/core';
import { AuthService } from './auth.service';
import { ApiService } from './api.service';
import { CommonModule } from '@angular/common';
//import { TaskFormComponent } from './task-form/task-form'
import { TaskFormComponent } from './task-form/task-form.component';



@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule,TaskFormComponent],
  templateUrl: './app.html'
})
export class AppComponent implements OnInit {
  loading = false;
  result: string | null = null;
  error: string | null = null;

  // 👉 ADD: evita registrar varias veces por la misma sesión
  private registeredOnce = false;

  constructor(private auth: AuthService, private api: ApiService) {}

  ngOnInit(): void {
    this.auth.init()
      .then(() => {
        // 👉 ADD: si ya quedaste autenticado tras el init (vuelta de Keycloak),
        // llama una sola vez a /me para registrar (JIT)
        if (this.isAuth()) this.ensureRegisteredOnce();
      })
      .catch(err => console.error('KC init error', err));
  }

  onLogin()    { this.auth.login(); }
  onRegister() { this.auth.register(); }
  onLogout()   { 
    this.registeredOnce = false; // 👉 ADD: resetea el flag al cerrar sesión
    this.auth.logout(); 
  }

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

  // 👉 ADD: función privada que dispara /me exactamente una vez por sesión
  private ensureRegisteredOnce() {
    if (this.registeredOnce) return;
    this.registeredOnce = true;
    this.api.registerUser().subscribe({
      next: () => {}, // no hacemos nada con la respuesta
      error: (e) => {
        // si falla, permite reintentar en el próximo render/acción
        this.registeredOnce = false;
        this.error = e?.message ?? JSON.stringify(e);
      }
    });
  }
  onSave(task: {title: string; status: string; dueAt: string}) {
      console.log('Payload listo para enviar al backend:', task);
  }
  onCancel() { console.log('Cancelado'); }

}
