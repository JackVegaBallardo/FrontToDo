// src/app/app.config.ts
import { ApplicationConfig, provideZoneChangeDetection, APP_INITIALIZER } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';

import { routes } from './app.routes';
import { authInterceptor } from './auth.interceptor';
import { AuthService } from './auth.service';

// (Opcional pero recomendado) inicializar Keycloak antes de renderizar la app
function initKeycloak(auth: AuthService) {
  return () => auth.init();
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),

    // HttpClient + interceptor que pone el Bearer token
    provideHttpClient(withInterceptors([authInterceptor])),

    // (Opcional) inicializa Keycloak en el arranque
    { provide: APP_INITIALIZER, useFactory: initKeycloak, deps: [AuthService], multi: true },
  ]
};
