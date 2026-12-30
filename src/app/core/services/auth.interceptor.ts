import { Injectable } from '@angular/core';
import {
  HttpErrorResponse,
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor
} from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { UserModel } from '../interfaces/users/userModel';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {

  currentUser: UserModel;

  constructor(private router: Router) { }

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {

    this.currentUser = JSON.parse(localStorage.getItem("User")) as UserModel;
    if (this.currentUser) {
      request = request.clone({
        headers: request.headers.set("X-Auth-Token", this.currentUser.token),
      });
    }
    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        // The session expired or was revoked: go back to the login page.
        if (error.status === 401) {
          localStorage.removeItem("id_token");
          localStorage.removeItem("User");
          this.router.navigateByUrl('/auth');
        }
        return throwError(() => error);
      })
    );
  }
}
