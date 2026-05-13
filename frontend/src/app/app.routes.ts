import { Routes } from '@angular/router';
import { RegisterComponent } from './register/register';
import { TicketComponent } from './ticket/ticket';
import { ScannerComponent } from './scanner/scanner';
import { Find } from './find/find';
import { find } from 'rxjs';

export const routes: Routes = [
  { path: '', redirectTo: '/registro', pathMatch: 'full' },
  { path: 'registro', component: RegisterComponent },
  { path: 'ticket', component: TicketComponent },
  { path: 'scanner', component: ScannerComponent },
  { path: 'buscar', component: Find }
];