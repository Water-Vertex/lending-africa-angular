import { Injectable } from '@angular/core';
import { 
  HttpInterceptor, 
  HttpRequest, 
  HttpHandler, 
  HttpEvent, 
  HttpErrorResponse 
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(private router: Router) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // Get token
    const token = localStorage.getItem('token');

    // Clone request with token
    let authReq = req;
    if (token) {
      authReq = req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });
    }

    return next.handle(authReq).pipe(
      catchError((error: HttpErrorResponse) => {
        // Only handle 401 errors
        if (error.status === 401) {
          const url = req.url;
          
          // IGNORE these URLs - DON'T logout
          const ignoreUrls = ['/login', '/logout', '/forgot-password', '/reset-password', '/staff'];
          const shouldIgnore = ignoreUrls.some(ignore => url.includes(ignore));
          
          if (shouldIgnore) {
            return throwError(() => error);
          }

          // For ALL other URLs - logout
          localStorage.clear();
          
          // Redirect to login
          this.router.navigate(['/login']);
        }
        
        return throwError(() => error);
      })
    );
  }
}