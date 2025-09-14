import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type Task = {
  title: string;
  status: 'pending' | 'in-progress' | 'done';
  dueAt: string; // ISO-8601
};

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './task-list.component.html',
  styleUrls: ['./task-list.component.scss']
})
export class TaskListComponent {
  @Input() tasks: Task[] = [];
}
