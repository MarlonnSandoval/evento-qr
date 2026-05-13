import { Component, OnInit } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { isPlatformBrowser } from '@angular/common';
import { PLATFORM_ID, inject } from '@angular/core';
import { RouterLink } from "@angular/router";



@Component({
  selector: 'app-ticket',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './ticket.html',
  styleUrl: './ticket.css',
})

export class TicketComponent {

  qrImage: string = '';
  nombre: string = '';
  evento: string = ''

  platformId = inject(PLATFORM_ID);

  constructor(
    private location: Location
  ) { }

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {

      const qr = localStorage.getItem('qr');
      const nombre = localStorage.getItem('nombre');
      const evento = localStorage.getItem('nombre');

      if (qr) {
        this.qrImage = `data:image/png;base64,${qr}`;
      }

      if (nombre) {
        this.nombre = nombre;
      }
    }
  }

  descargarQR() {
    const link = document.createElement('a');
    link.href = this.qrImage;
    link.download = 'qr-evento.png';
    link.click();
  }

  regresar() {
    this.location.back();
  }
}

