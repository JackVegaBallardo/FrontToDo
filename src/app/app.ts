// app.component.ts
import { Component, OnInit } from '@angular/core';
import { AuthService } from './auth.service';
import { ApiService, TaskDto } from './api.service';
import { CommonModule } from '@angular/common';
//import { TaskFormComponent } from './task-form/task-form'
import { TaskFormComponent } from './task-form/task-form.component';
import { TaskListComponent } from './task-list/task-list.component';

type TaskVM = { title: string; status: 'pending'|'in-progress'|'done'; dueAt: string };

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule,TaskFormComponent,TaskListComponent],
  templateUrl: './app.html'
})
export class AppComponent implements OnInit {
  loading = false;
  result: string | null = null;
  error: string | null = null;
  showForm = false;
  view: 'list' | 'create' | 'stats' = 'list'; 
  tasks: TaskVM[] = [];
  
  

  /*tasks = [
  { title: 'Comprar frutas',    status: 'pending',     dueAt: new Date(Date.now()+ 2*60*60*1000).toISOString() },
  { title: 'Enviar informe',    status: 'in-progress', dueAt: new Date(Date.now()+24*60*60*1000).toISOString() },
  { title: 'Pagar servicios',   status: 'done',        dueAt: new Date(Date.now()-12*60*60*1000).toISOString() },
  { title: 'Llamar al cliente', status: 'pending',     dueAt: new Date(Date.now()+48*60*60*1000).toISOString() }
  ];*/

 
  private registeredOnce = false;

  constructor(private auth: AuthService, private api: ApiService) {}

  ngOnInit(): void {
    this.auth.init()
      .then(() => {
        if (this.isAuth()) this.ensureRegisteredOnce();
      })
      .catch(err => console.error('KC init error', err));
  }

  onLogin()    { this.auth.login(); }
  onRegister() { this.auth.register(); }
  onLogout()   { 
    this.registeredOnce = false; 
    this.auth.logout(); 
  }

  isAuth()     { return this.auth.isAuthenticated(); }
  username()   { return this.auth.getUsername() ?? '(sin usuario)'; }

  callHello() {
    this.loading = true;
    this.result = this.error = null;
    this.api.hello().subscribe({
      next: (r) => { this.result = r; this.loading = false; },
      error: (e) => { this.error = e?.message ?? JSON.stringify(e); this.loading = false; }
    });
  }

  
  private ensureRegisteredOnce() {
    if (this.registeredOnce) return;
    this.registeredOnce = true;
    this.api.registerUser().subscribe({
      next: () => {}, 
      error: (e) => {
        this.registeredOnce = false;
        this.error = e?.message ?? JSON.stringify(e);
      }
    });
  }
  /*onSave(task: {title: string; status: string; dueAt: string}) {
      console.log('Payload listo para enviar al backend:', task);
       this.showForm = false;
  }*/
  onCancel() { 
    this.showForm = false;
    console.log('Cancelado'); 
  }
  loadTasks() {
  this.api.getTasks().subscribe({
    next: (list) => this.tasks = list.map(d => this.toVM(d)),
    error: (e) => console.error(e)
  });
  } 
  private toVM(dto: TaskDto): TaskVM {
  const status = dto.taskStatus.toLowerCase().replace('_','-') as TaskVM['status'];
  return {
    title: dto.title,
    status,
    dueAt: dto.dueDate || dto.createdAt
  };
   }

   onSave(f: {
  title: string;
  status: 'PENDING'|'IN_PROGRESS'|'DONE'|'ARCHIVED';
  priority: 'LOW'|'MEDIUM'|'HIGH'|'CRITICAL';
  dueAt: string;
}) {
  const toLocalDateTime = (s: string) => {
    if (!s) return s;
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(s)) return `${s}:00`;
    if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(s)) return s.replace(' ', 'T') + ':00';
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return `${s}T00:00:00`;
    return s;
  };

  const dto = {
    title: f.title.trim(),
    taskStatus: f.status,     // EXACTO, MAYÚSCULAS
    taskPriority: f.priority, // EXACTO, MAYÚSCULAS
    dueDate: toLocalDateTime(f.dueAt)
  };

  console.log('DTO que envío:', dto);

  this.api.createTask(dto).subscribe({
    next: (created) => {
      this.tasks = [this.toVM(created), ...this.tasks];
      this.view = 'list';
    },
    error: (e) => console.error(e)
  });
}
}
