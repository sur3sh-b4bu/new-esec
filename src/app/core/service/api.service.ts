import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { of, tap, Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ApiService {
  public http = inject(HttpClient);
  public baseUrl = signal<string>('');
  private postCache = signal<Map<string, any>>(new Map());

  public httpPost<T = any>(endPoint: string, proc: any, useCache: boolean = true): Observable<T> {
    const key = endPoint + '_' + JSON.stringify(proc);
    if (useCache && this.postCache().has(key)) {
      return of(this.postCache().get(key));
    }
    return this.http.post<T>(this.baseUrl() + '/' + endPoint, proc).pipe(
      tap((res) => {
        if (useCache) {
          this.postCache().set(key, res);
        }
      }),
    );
  }
  public clearCache() {
    this.postCache().clear();
  }
}
