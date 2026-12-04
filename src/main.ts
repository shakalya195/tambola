import { Component, HostListener, OnDestroy, OnInit, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';

type Cell = { n: number; marked: boolean };

@Component({
  selector: 'app-root',
  template: `
    <div class="page">
      <header>
        <h1>Number Flash</h1>
        <p class="status">
          @if (view() === 'ticket') {
            Tap a number to mark or unmark it
          } @else if (current() === 0) {
            Press start or hit space to begin
          } @else if (paused()) {
            Paused on number <strong>{{ current() }}</strong>
          } @else {
            Number <strong>{{ current() }}</strong> is up
          }
        </p>
      </header>

      @if (view() === 'game') {
        <button class="start-btn" (click)="toggle()">
          {{ running() ? (paused() ? 'Resume' : 'Pause') : 'Start' }}
        </button>

        <div class="grid">
          @for (cell of cells; track cell.n) {
            <div
              class="box"
              [class.green]="cell.n === activeGreen() && !paused()"
              [class.red]="redCells().has(cell.n)"
            >
              {{ cell.n }}
            </div>
          }
        </div>

        @if (!running()) {
          <button
            class="ticket-btn"
            (click)="generateTicket()"
            [disabled]="cooldownLeft() > 0"
          >
            @if (cooldownLeft() > 0) {
              New ticket in {{ cooldownLeft() }}s
            } @else {
              Generate Tambola Ticket
            }
          </button>
        }
      } @else {
        <div class="ticket">
          @for (row of ticket(); track $index) {
            <div class="ticket-row">
              @for (cell of row; track $index) {
                @if (cell) {
                  <button
                    class="box ticket-cell"
                    [class.red]="cell.marked"
                    (click)="toggleMark(cell)"
                  >
                    {{ cell.n }}
                  </button>
                } @else {
                  <div class="box ticket-blank"></div>
                }
              }
            </div>
          }
        </div>

        <button class="start-btn" (click)="closeTicket()">Back to game</button>
      }
    </div>
  `,
  styles: `
    * { box-sizing: border-box; }
    body { margin: 0; }

    .page {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 20px;
      padding: 24px 16px 48px;
      font-family: 'Segoe UI', system-ui, sans-serif;
      background: #101214;
      color: #e8eaed;
    }

    header { text-align: center; }

    h1 {
      margin: 0 0 8px;
      font-size: 28px;
      font-weight: 700;
      letter-spacing: 0.02em;
    }

    .status { margin: 0; color: #9aa0a6; font-size: 15px; }
    .status strong { color: #34a853; font-size: 18px; }

    .start-btn, .ticket-btn {
      padding: 10px 36px;
      font-size: 16px;
      font-weight: 600;
      color: #fff;
      background: #1a73e8;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      transition: background 0.2s, transform 0.1s;
    }

    .ticket-btn { background: #188038; }
    .start-btn:hover { background: #1765cc; }
    .ticket-btn:hover:not(:disabled) { background: #146c2e; }
    .start-btn:active, .ticket-btn:active:not(:disabled) { transform: scale(0.97); }
    .ticket-btn:disabled { background: #3a3f45; color: #9aa0a6; cursor: not-allowed; }

    .grid {
      display: grid;
      grid-template-columns: repeat(10, 1fr);
      gap: 6px;
      width: 100%;
      max-width: 720px;
    }

    .box {
      aspect-ratio: 1 / 1;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: clamp(10px, 2vw, 16px);
      font-weight: 600;
      color: #cfd4da;
      background: #3a3f45;
      border: none;
      border-radius: 6px;
      transition: background 0.25s, color 0.25s, transform 0.25s;
    }

    .box.green {
      color: #06240f;
      background: #2ecc71;
      animation: flash 0.4s ease-in-out infinite;
      transform: scale(1.08);
    }

    .box.red {
      color: #fff;
      background: #d93025;
      transform: scale(1.02);
    }

    .ticket {
      width: 100%;
      max-width: 640px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      background: #1b1e22;
      padding: 14px;
      border-radius: 12px;
      border: 1px solid #2c3138;
    }

    .ticket-row {
      display: grid;
      grid-template-columns: repeat(9, 1fr);
      gap: 8px;
    }

    .ticket-cell { cursor: pointer; }
    .ticket-cell:hover:not(.red) { background: #4a5058; }
    .ticket-blank { background: #14161a; }

    @keyframes flash {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.35; }
    }
  `,
})
export class App implements OnInit, OnDestroy {
  readonly cells = Array.from({ length: 100 }, (_, i) => ({ n: i + 1 }));
  readonly activeGreen = signal(0);
  readonly redCells = signal<ReadonlySet<number>>(new Set());
  readonly current = signal(0);
  readonly running = signal(false);
  readonly paused = signal(false);
  readonly view = signal<'game' | 'ticket'>('game');
  readonly ticket = signal<(Cell | null)[][]>([]);
  readonly cooldownLeft = signal(0);

  private timer: ReturnType<typeof setInterval> | null = null;
  private cooldownTimer: ReturnType<typeof setInterval> | null = null;
  private cooldownUntil = 0;

  ngOnInit() {
    window.speechSynthesis?.getVoices();
  }

  @HostListener('window:keydown', ['$event'])
  onKeydown(event: KeyboardEvent) {
    if (event.code === 'Space' && this.view() === 'game') {
      event.preventDefault();
      this.toggle();
    }
  }

  toggle() {
    if (this.running() && !this.paused()) {
      this.pause();
    } else if (this.running() && this.paused()) {
      this.resume();
    } else {
      this.start();
    }
  }

  private start() {
    this.running.set(true);
    this.paused.set(false);
    this.redCells.set(new Set());
    this.pickNext();
    this.timer = setInterval(() => this.pickNext(), 5000);
  }

  private pause() {
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
    this.paused.set(true);
    this.activeGreen.set(0);
    window.speechSynthesis?.cancel();
  }

  private resume() {
    this.paused.set(false);
    this.pickNext();
    this.timer = setInterval(() => this.pickNext(), 5000);
  }

  private pickNext() {
    const red = new Set(this.redCells());

    let next = 0;
    do {
      next = Math.floor(Math.random() * 100) + 1;
    } while (red.has(next) && red.size < 100);

    this.activeGreen.set(next);
    this.current.set(next);
    red.add(next);
    this.redCells.set(red);
    this.speak(next);
  }

  private speak(n: number) {
    const synth = window.speechSynthesis;
    if (!synth) return;
    synth.cancel();
    const utter = new SpeechSynthesisUtterance(n.toString());
    utter.rate = 1;
    utter.pitch = 1;
    synth.speak(utter);
  }

  generateTicket() {
    if (this.cooldownLeft() > 0) return;
    if (this.running() && !this.paused()) this.pause();
    this.ticket.set(this.buildTicket());
    this.view.set('ticket');

    this.cooldownUntil = Date.now() + 5 * 60 * 1000;
    this.cooldownLeft.set(300);
    this.cooldownTimer = setInterval(() => {
      const left = Math.max(0, Math.ceil((this.cooldownUntil - Date.now()) / 1000));
      this.cooldownLeft.set(left);
      if (left === 0) this.clearCooldownTimer();
    }, 1000);
  }

  toggleMark(cell: Cell) {
    this.ticket.update(rows =>
      rows.map(row => row.map(c => (c === cell ? { ...c, marked: !c.marked } : c)))
    );
  }

  closeTicket() {
    this.view.set('game');
  }

  private buildTicket(): (Cell | null)[][] {
    while (true) {
      const counts = this.columnCounts();
      const columns: number[][] = counts.map((count, c) => {
        const min = c === 0 ? 1 : c * 10;
        const max = c === 8 ? 90 : c * 10 + 9;
        const pool = Array.from({ length: max - min + 1 }, (_, i) => min + i);
        for (let i = pool.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [pool[i], pool[j]] = [pool[j], pool[i]];
        }
        return pool.slice(0, count).sort((a, b) => a - b);
      });

      const rowSlots: number[][] = [[], [], []];
      const rowsByCol: number[][] = columns.map((col, c) => {
        const idx = [0, 1, 2].sort(() => Math.random() - 0.5).slice(0, col.length);
        idx.forEach((row, i) => {
          rowSlots[row].push(c);
        });
        return idx;
      });

      if (rowSlots.some(row => row.length !== 5)) continue;

      const grid: (Cell | null)[][] = Array.from({ length: 3 }, () =>
        Array.from({ length: 9 }, () => null)
      );
      columns.forEach((col, c) => {
        col.forEach((n, i) => {
          grid[rowsByCol[c][i]][c] = { n, marked: false };
        });
      });
      return grid;
    }
  }

  private columnCounts(): number[] {
    while (true) {
      const counts = Array.from({ length: 9 }, () => Math.floor(Math.random() * 3) + 1);
      const sum = counts.reduce((a, b) => a + b, 0);
      if (sum === 15) return counts;
      const diff = 15 - sum;
      if (Math.abs(diff) > 8) continue;
      let i = 0;
      let remaining = diff;
      while (remaining !== 0 && i < 9) {
        const next = counts[i] + remaining;
        if (next >= 1 && next <= 3) {
          counts[i] = next;
          remaining = 0;
        }
        i++;
      }
      if (remaining === 0) return counts;
    }
  }

  private clearCooldownTimer() {
    if (this.cooldownTimer !== null) {
      clearInterval(this.cooldownTimer);
      this.cooldownTimer = null;
    }
  }

  ngOnDestroy() {
    if (this.timer !== null) clearInterval(this.timer);
    this.clearCooldownTimer();
    window.speechSynthesis?.cancel();
  }
}

bootstrapApplication(App);
