import { Component, OnInit } from '@angular/core';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.html'
})
export class AppComponent implements OnInit {
  constructor(private auth: AuthService) {}

  ngOnInit(): void {
    // Inicializa Keycloak al arrancar la app
    this.auth.init()
      .then(() => console.log('Keycloak listo'))
      .catch(err => console.error('Error inicializando Keycloak', err));
  }

  onLogin()    { this.auth.login(); }
  onRegister() { this.auth.register(); }
  onLogout()   { this.auth.logout(); }
}