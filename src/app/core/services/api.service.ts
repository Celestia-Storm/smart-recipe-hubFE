import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

type QueryValue = string | number | boolean | null | undefined;

@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(private http: HttpClient) {}

  get<T>(url: string, params?: Record<string, QueryValue>): Observable<T> {
    return this.http.get<T>(this.appendParams(url, params));
  }

  post<T>(url: string, body: unknown, params?: Record<string, QueryValue>): Observable<T> {
    return this.http.post<T>(this.appendParams(url, params), body);
  }

  put<T>(url: string, body: unknown, params?: Record<string, QueryValue>): Observable<T> {
    return this.http.put<T>(this.appendParams(url, params), body);
  }

  delete<T>(url: string, params?: Record<string, QueryValue>): Observable<T> {
    return this.http.delete<T>(this.appendParams(url, params));
  }

  private appendParams(base: string, params?: Record<string, QueryValue>): string {
    if (!params) {
      return base;
    }

    const query = Object.entries(params)
      .filter(([, value]) => value !== undefined && value !== null && value !== '')
      .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
      .join('&');

    if (!query) {
      return base;
    }

    const separator = base.includes('?') ? '&' : '?';
    return `${base}${separator}${query}`;
  }
}
