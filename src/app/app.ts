import { Component, AfterViewInit, signal, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';

declare var LeaderLine: any;

interface Step {
  id: number;
  description: string;
}

interface Task {
  id: number;
  title: string;
  steps: Step[];
}

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  standalone: true,
  styleUrl: './app.css',
})
export class App implements AfterViewInit, OnInit {
  protected readonly title = signal('dark-manager');

  tasks: Task[] = [];
  lines: Map<string, any> = new Map(); // 👈 خطوط فعال ذخیره میشن

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.http.get<{ tasks: Task[] }>('/data.json').subscribe((data) => {
      this.tasks = data.tasks;
    });

    // 👇 اطمینان از آپدیت شدن خطوط هنگام تغییر صفحه
    window.addEventListener('resize', () => this.updateAllLines());
    window.addEventListener('scroll', () => this.updateAllLines());
  }

  ngAfterViewInit() {}

  drawLines(id: number) {
    this.tasks.forEach((task) => {
      if (task.id === id) {
        const taskEl = document.getElementById('task-' + task.id);
        if (!taskEl) return;

        task.steps.forEach((step) => {
          const stepId = `task-${task.id}-step-${step.id}`;
          const stepEl = document.getElementById(stepId);
          if (!stepEl) return;

          const lineKey = `${task.id}-${step.id}`;

          if (stepEl.classList.contains('hidden')) {
            // 👇 نمایش مرحله و رسم خط
            stepEl.classList.remove('hidden');

            setTimeout(() => {
              const line = new LeaderLine(taskEl, stepEl, {
                color: '#1E3A8A',
                endPlug: 'arrow',
                size: 2,
                path: 'straight',
                startSocket: 'right',  // 👈 همیشه از سمت راست باکس تسک
                endSocket: 'left'
              });
              this.lines.set(lineKey, line);
              this.updateAllLines(); // بعد از رسم، همه خط‌ها آپدیت بشن
            }, 10);
          } else {
            // 👇 مخفی کردن مرحله و حذف خط مربوطه
            stepEl.classList.add('hidden');

            const line = this.lines.get(lineKey);
            if (line) {
              line.remove();
              this.lines.delete(lineKey);
            }

            this.updateAllLines(); // بعد از حذف، باقی خط‌ها آپدیت بشن
          }
        });
      }
    });
  }

  // 👇 آپدیت همه خط‌ها برای هماهنگی با موقعیت جدید DOM
  updateAllLines() {
    this.lines.forEach((line) => {
      if (line) line.position();
    });
  }
}
