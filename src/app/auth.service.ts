import Keycloak, { KeycloakInstance } from 'keycloak-js';
import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private keycloak: KeycloakInstance;
  private initPromise?: Promise<boolean>; // ← guarda el init

  constructor() {
    this.keycloak = new Keycloak({
      url: 'http://localhost:8095',
      realm: 'master',
      clientId: 'ask-api',
    });
  }

  init(): Promise<boolean> {
    if (this.initPromise) return this.initPromise;          // ← evita doble init
    this.initPromise = this.keycloak.init({
      onLoad: 'check-sso',
      pkceMethod: 'S256',
      checkLoginIframe: false,
      redirectUri: window.location.origin,
    })
    .then(() => true)
    .catch(err => { this.initPromise = undefined; throw err; }); // permite reintentar si falló
    return this.initPromise;
  }

  login()    { return this.keycloak.login({ redirectUri: window.location.origin }); }
  register() { return this.keycloak.register({ redirectUri: window.location.origin }); }
  logout()   { return this.keycloak.logout({ redirectUri: window.location.origin }); }

  getToken(): Promise<string> { return this.keycloak.updateToken(30).then(() => this.keycloak.token!); }
  isAuthenticated(): boolean { return !!this.keycloak.authenticated; }
  getUsername(): string | undefined { return this.keycloak.tokenParsed?.['preferred_username'] as string | undefined; }
}
