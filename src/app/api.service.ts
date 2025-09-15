import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
export interface TaskDto {
  id: number;
  title: string;
  dueDate: string;        // LocalDateTime => string ISO
  taskStatus: string;     // p.ej. "PENDING" | "IN_PROGRESS" | "DONE"
  taskPriority: string;   // p.ej. "LOW" | "MEDIUM" | "HIGH"
  createdAt: string;
  updatedAt: string;
  createdBy: number;
 }
 export type TaskStatus = 'PENDING' | 'IN_PROGRESS' | 'DONE' |'ARCHIVED';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH'|'CRITICAL';

 export interface TaskSaveRequestDto {
  title: string;
  taskStatus: TaskStatus;
  taskPriority: TaskPriority;
  dueDate: string;      // "YYYY-MM-DDTHH:mm[:ss]"
}
@Injectable({ providedIn: 'root' })
export class ApiService {
  private base = 'http://localhost:8096';
  
  constructor(private http: HttpClient) {}


 hello(): import('rxjs').Observable<string> {
  return this.http.get(`${this.base}/secure/hello`, { responseType: 'text' });
 }
 registerUser() {
    return this.http.get(`${this.base}/me`);
  }
  getTasks() {
  return this.http.get<TaskDto[]>(`${this.base}/api/tasks/user`);
  }
  createTask(dto: TaskSaveRequestDto) {
  return this.http.post<TaskDto>(`${this.base}/api/tasks`, dto);
  }
}
