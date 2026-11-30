import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { IAuthUser } from '../../models/auth.interface';

@Injectable({ providedIn: 'root' })
export class AccountService {
  private readonly http = inject(HttpClient);

  updateProfile(body: { name: string; email: string; phone?: string }): Observable<{ message: string; user: IAuthUser }> {
  return this.http.put<{ message: string; user: IAuthUser }>(`${environment.baseUrl}/api/v1/users/updateMe/`, body);
}

  changePassword(body: { currentPassword: string; password: string; rePassword: string }): Observable<{ message: string; token: string }> {
    return this.http.put<{ message: string; token: string }>(`${environment.baseUrl}/api/v1/users/changeMyPassword`, body);
  }
}