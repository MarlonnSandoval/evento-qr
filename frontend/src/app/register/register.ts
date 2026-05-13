import { Component, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ApiService } from '../services/api';
import { Router, RouterLink } from '@angular/router';
import { OnInit } from '@angular/core';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css',
})

export class RegisterComponent implements OnInit {

  nombre: string = '';
  dni: string = '';
  telefono: string = '';
  qrImage: string = '';
  mensaje: string = '';
  eventos: any[] = [];
  evento_id: any = null;

  constructor(
    private apiService: ApiService,
    private router: Router
  ) { }
  ngOnInit() {
    this.apiService.getEventos().subscribe({
      next: (data) => {
        console.log("Eventos:", data);
        this.eventos = data;
      },
      error: (err) => {
        console.error(err);
      }
    });
  }
  registrar() {
    const data = {
      nombre: this.nombre,
      dni: this.dni,
      telefono: this.telefono,
      evento_id: this.evento_id
    };

    this.apiService.register(data).subscribe({
      next: (response) => {
        console.log(response);

        // Guardamos en localStorage (simple)
        localStorage.setItem('qr', response.qr);
        localStorage.setItem('nombre', this.nombre);

        // Redirigir
        this.router.navigate(['/ticket']);
      },
      error: (error) => {
        console.error(error);
        this.mensaje = 'Error en el registro ❌';
      }
    });
  }

  validarNumeros(event: KeyboardEvent) {
    const charCode = event.which ? event.which : event.keyCode;
    if (charCode > 31 && (charCode < 48 || charCode > 57)) {
      event.preventDefault();
    }
  }


}