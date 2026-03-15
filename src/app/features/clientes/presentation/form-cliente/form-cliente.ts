// import { Component, inject, OnInit } from '@angular/core';
// import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
// import { ActivatedRoute, Router } from '@angular/router';
// import { Store } from '@ngrx/store';
// import * as ClienteSelector from '../../../../core/state/clientes/clientes.selectors';
// import { ClientesActions } from '../../../../core/state/clientes/clientes.action';
// import { filter, take } from 'rxjs';
// import { CommonModule } from '@angular/common';
// import { TextInputManager } from '../../../../core/utils/textInputManager';
// import { Estado } from '../../../../core/enums/estado-application';
// import { clienteIdLocalStorageKey } from '../cliente/cliente';
// import { UsuarioCliente } from '../../domain/cliente.model';

// interface ClienteForm {
//   dni: FormControl<string | null>;
//   nombre: FormControl<string | null>;
//   apellido: FormControl<string | null>;
//   celular: FormControl<string | null>;
//   sexo: FormControl<string | null>;
//   correo: FormControl<string | null>;
//   vehiculoId: FormControl<number | null>;
//   placa: FormControl<string | null>;
//   // activo: FormControl<boolean>;
// }

// @Component({
//   selector: 'app-form-cliente',
//   imports: [CommonModule, ReactiveFormsModule],
//   templateUrl: './form-cliente.html',
//   styleUrl: './form-cliente.scss'
// })
// export class FormCliente implements OnInit {
//   private fb = inject(FormBuilder);
//   private router = inject(Router);

//   private activatedRoute = inject(ActivatedRoute);
//   private store = inject(Store);
//   public inputManager = inject(TextInputManager);

//   isSaving$ = this.store.select(ClienteSelector.selectIsSaving);
//   isLoadingForm$ = this.store.select(ClienteSelector.selectIsLoadingForm);
//   formEntity$ = this.store.select(ClienteSelector.selectForm);
//   // tipoVehiculosList$ = this.store.select(ClienteSelector.selectTipoVehiculos);
//   tipoSexoList$ = this.store.select(ClienteSelector.selectTipoSexo);

//   // Modo
//   Estado = Estado;
//   applicationMode = Estado.register;
//   private id: string | null = null;
//   showPassword = false;

//   form = this.fb.group<ClienteForm>({
//     dni: this.fb.control('', { nonNullable: true }),
//     nombre: this.fb.control('', { nonNullable: true }),
//     apellido: this.fb.control('', { nonNullable: true }),
//     celular: this.fb.control('', { nonNullable: true }),
//     sexo: this.fb.control('', { nonNullable: true }),
//     correo: this.fb.control('', { nonNullable: true }),
//     vehiculoId: this.fb.control(null),
//     placa: this.fb.control('', { nonNullable: true }),
//     //activo: this.fb.control(false, { nonNullable: true })
//   });

//   ngOnInit(): void {
//     const mode = this.activatedRoute.snapshot.paramMap.get('mode') as keyof typeof Estado;

//     if (mode && Estado[mode]) {
//       this.applicationMode = Estado[mode];
//     }

//     this.store.dispatch(ClientesActions.getTipoVehiculos());

//     this.id = localStorage.getItem(clienteIdLocalStorageKey);

//     if (this.id) {

//       this.store.dispatch(ClientesActions.getOne({ id: this.id }));

//       this.formEntity$
//         .pipe(filter(Boolean), take(1))
//         .subscribe((r: UsuarioCliente) => {

//           this.form.patchValue({
//             dni: r.dni,
//             nombre: r.nombres,
//             apellido: r.apellidos,
//             celular: r.celular,
//             correo: r.correo,
//             sexo: r.sexo,
//             vehiculoId: r.repartidor.vehiculoId ? Number(r.repartidor.vehiculoId) : null,
//             placa: r.repartidor.placa
//           });

//           this.form.disable();
//         });
//     }
//   }

//   cancelar(): void { this.router.navigate(['/clientes']); }

// }
