import { Component, OnInit, OnDestroy, Inject, PLATFORM_ID, ChangeDetectorRef } from '@angular/core'; // Agregamos ChangeDetectorRef
import { isPlatformBrowser, CommonModule, Location } from '@angular/common';
import { ApiService } from '../services/api';
import { BrowserMultiFormatReader, IScannerControls } from '@zxing/browser';

@Component({
  selector: 'app-scanner',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './scanner.html',
  styleUrl: './scanner.css',
})
export class ScannerComponent implements OnInit, OnDestroy {
  scanner = new BrowserMultiFormatReader();
  controls?: IScannerControls;
  resultado: any = null;
  escaneado: boolean = false;
  camaraEncendida: boolean = false;

  constructor(
    private apiService: ApiService,
    @Inject(PLATFORM_ID) private platformId: Object,
    private cdr: ChangeDetectorRef,
    private location: Location
  ) {}

  async ngOnInit() {
    
  }

  async encenderCamara() {
    if (!isPlatformBrowser(this.platformId)) return;

    try {
      this.camaraEncendida = true;
      this.resultado = null; // Limpiamos resultados previos al encender
      this.escaneado = false;

      const devices = await BrowserMultiFormatReader.listVideoInputDevices();
      const selectedDeviceId = devices[0].deviceId;

      this.controls = await this.scanner.decodeFromVideoDevice(
        selectedDeviceId,
        'video',
        (result) => {
          if (result && !this.escaneado) {
            this.escaneado = true;
            this.validar(result.getText());
            this.cdr.detectChanges();
          }
        }
      );
      this.cdr.detectChanges();
    } catch (error) {
      console.error("No se pudo encender la cámara:", error);
      this.camaraEncendida = false;
    }
  }

  apagarCamara() {
    if (this.controls) {
      this.controls.stop(); // Detiene el hardware de la cámara
      this.controls = undefined;
      this.camaraEncendida = false;
      this.cdr.detectChanges();
    }
  }

  validar(qrValue: string) {
    const id = qrValue.replace("INVITADO:", "");
    
    this.apiService.validar(Number(id)).subscribe({
      next: (res) => {
        console.log("Respuesta recibida:", res);
        this.resultado = res;
        this.cdr.detectChanges(); // <--- Segunda actualización: mostrar mensaje en HTML
      },
      error: (err) => {
        console.error(err);
        this.resultado = { message: "Error al validar" };
        this.cdr.detectChanges(); // <--- Tercera actualización: mostrar error
      }
    });
  }

  ngOnDestroy(): void {
    this.apagarCamara();
  }

  resetScan() {
    this.escaneado = false;
    this.resultado = null;
    this.cdr.detectChanges(); // <--- Cuarta actualización: limpiar pantalla
  }
}