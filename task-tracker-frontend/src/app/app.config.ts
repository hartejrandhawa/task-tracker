import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';

import { routes } from './app.routes';

// This is where Angular's app-wide "providers" get registered - think of
// it as the root of the Dependency Injection tree. provideHttpClient()
// is what makes HttpClient available to be injected into TaskService
// (and any other service) anywhere in the app.
export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient()
  ]
};
