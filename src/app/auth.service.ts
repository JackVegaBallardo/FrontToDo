// src/app/auth.service.ts
import Keycloak, { KeycloakInstance } from 'keycloak-js';
import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private keycloak: KeycloakInstance;

  constructor() {
    this.keycloak = new Keycloak({
      url: 'http://localhost:8095',         
      realm: 'master',                    
      clientId: 'ask-api',               
    });
  }

  init(): Promise<boolean> {
    return this.keycloak.init({
      onLoad: 'check-sso',                  
      pkceMethod: 'S256',
      checkLoginIframe: false,
      redirectUri: window.location.origin
      //redirectUri: window.location.origin,   // http://localhost:4200
    });
  }

  login() {
    return this.keycloak.login();            
  }

  register() {
    return this.keycloak.register();         
  }

  logout() {
    return this.keycloak.logout({ redirectUri: window.location.origin });
  }

  getToken(): Promise<string> {
    return this.keycloak.updateToken(30).then(() => this.keycloak.token!);
  }

  isAuthenticated(): boolean {
    return !!this.keycloak.authenticated;
  }

  getProfileSub(): string | undefined {
    return this.keycloak.tokenParsed?.sub as string | undefined;
  }

  getUsername(): string | undefined {
  return this.keycloak.tokenParsed?.['preferred_username'] as string | undefined;
  }
}
