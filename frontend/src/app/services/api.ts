import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ApiService {

  private apiUrl = 'http://localhost:8000';

  constructor(private http: HttpClient) { }

  register(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, data);
  }

  getEventos() {
    return this.http.get<any[]>(`${this.apiUrl}/eventos`);

  }
  validar(id: number) {
    return this.http.post(`${this.apiUrl}/validar/${id}`, {});
  }

  buscarPorDni(dni: string) {
    return this.http.get(`${this.apiUrl}/invitado/${dni}`);
  }

}