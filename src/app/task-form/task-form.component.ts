import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

type Status = 'pending' | 'in-progress' | 'done';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './task-form.component.html',
  styleUrls: ['./task-form.component.scss']
})
export class TaskFormComponent {
  @Output() save = new EventEmitter<{title: string; status: Status; dueAt: string}>();
  @Output() cancel = new EventEmitter<void>();

  readonly statuses: Status[] = ['pending','in-progress','done'];
  
  form!: FormGroup;
 

  constructor(private fb: FormBuilder) {
    // Datos sintéticos: status aleatorio (título queda vacío)
    const random = this.statuses[Math.floor(Math.random() * this.statuses.length)];
    //this.form.patchValue({ status: random });
    this.form = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(3)]],
    status: ['pending' as Status, Validators.required],
    // datetime-local necesita string con formato "YYYY-MM-DDTHH:MM"
    dueAt: [this.defaultDueAt(), Validators.required]
  });
  }

  private defaultDueAt(): string {
    const d = new Date();
    d.setHours(d.getHours() + 48);                   // +48h
    d.setMinutes(Math.ceil(d.getMinutes()/15)*15, 0, 0); // redondeo a 15 min
    // formateo para input datetime-local
    const pad = (n: number) => n.toString().padStart(2,'0');
    const yyyy = d.getFullYear();
    const mm = pad(d.getMonth()+1);
    const dd = pad(d.getDate());
    const hh = pad(d.getHours());
    const mi = pad(d.getMinutes());
    return `${yyyy}-${mm}-${dd}T${hh}:${mi}`;
  }

  onSubmit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.save.emit(this.form.getRawValue() as any);
  }

  onCancel() {
    this.cancel.emit();
    this.form.reset({
      title: '',
      status: this.statuses[Math.floor(Math.random() * this.statuses.length)],
      dueAt: this.defaultDueAt()
    });
  }
}
