import { Component, ChangeDetectorRef } from '@angular/core';
import { ApiService } from '../services/api';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-find',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './find.html',
  styleUrl: './find.css',
})
export class Find {
  dni: string = '';
  nombre: string = '';
  qrImage: string = '';
  eventos: any[] = [];
  evento_id: any = null;
  resultado: any[] | null = null;

  constructor(
    private apiService: ApiService,
    private cdr: ChangeDetectorRef,
  ) { }

  buscar() {
    if (!this.dni) return;

    // 1. Limpiamos antes de buscar para resetear la vista
    this.resultado = null;

    this.apiService.buscarPorDni(this.dni).subscribe({
      next: (res: any) => {
        console.log("Respuesta recibida:", res);

        // 2. Asignamos la data (asegúrate que el backend envíe 'data')
        // Usamos el operador spread [...] para asegurar una nueva referencia
        this.resultado = res.data ? [...res.data] : [];

        // 3. Forzamos la detección
        this.cdr.markForCheck();
        this.cdr.detectChanges();

        this.dni = '';
      },
      error: (err) => {
        console.error("Error en API:", err);
        this.resultado = [];
        this.cdr.detectChanges();
      }
    });
  }

  descargarQR() {
    const link = document.createElement('a');
    link.href = this.qrImage;
    link.download = 'qr-evento.png';
    link.click();
  }

}
