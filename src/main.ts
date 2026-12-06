import { Component, HostListener, OnDestroy, OnInit, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';

type Cell = { n: number; marked: boolean };
type View = 'home' | 'game' | 'ticket' | 'rules';

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  template: `
    <div class="page">
      @if (view() === 'home') {
        <header class="home-header">
          <h1>Tambola</h1>
          <p (click)="openRules()" class="cursor-pointer">Game Rules</p>
          <p class="status">Choose an option to get started</p>
        </header>

        <div class="home-actions">
          <button class="home-btn grid-btn" (click)="openGame()">
            <span class="home-btn-title">Generate Tambola Grid</span>
            <span class="home-btn-sub">Play the 1–100 number caller</span>
          </button>

          <button
            class="home-btn ticket-btn"
            (click)="openTicketFromHome()"
            [disabled]="cooldownLeft() > 0"
          >
            <span class="home-btn-title">
              @if (cooldownLeft() > 0) {
                New ticket in {{ cooldownLeft() }}s
              } @else {
                Generate Player Ticket
              }
            </span>
            <span class="home-btn-sub">Get your 15-number ticket to play along</span>
          </button>
        </div>
      }

      @if (view() === 'game') {
        <header>
          <h1>Number Flash</h1>
          <p class="status">
            @if (current() === 0) {
              Press start or hit space to begin
            } @else if (paused()) {
              Paused on number <strong>{{ current() }}</strong>
            } @else {
              Number <strong>{{ current() }}</strong> is up
            }
          </p>
        </header>
        <div>
          <button class="start-btn" (click)="toggle()">
            {{ running() ? (paused() ? 'Resume' : 'Pause') : 'Start' }}
          </button>
          <input [(ngModel)]="showFullFlash" type="checkbox"/>
        </div>
        <div class="grid">
          @if(showFullFlash){
            <div id="full-flash">{{current()}}</div>
          }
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

        <button class="back-btn" (click)="goHome()">Back to home</button>
      }

      @if (view() === 'ticket') {
        <header>
          <h1>Your Ticket</h1>
          <p class="status">Tap a number to mark or unmark it</p>
        </header>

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

        <button class="back-btn" (click)="goHome()">Back to home</button>
      }

      @if (view() === 'rules') {
<h2>Corner</h2>
<div class="ticket"><div class="ticket-row"><div class="box ticket-blank"></div><button class="box ticket-cell red"> 11 </button><button class="box ticket-cell"> 26 </button><button class="box ticket-cell"> 37 </button><button class="box ticket-cell"> 40 </button><div class="box ticket-blank"></div><div class="box ticket-blank"></div><div class="box ticket-blank"></div><button class="box ticket-cell red"> 86 </button></div><div class="ticket-row"><button class="box ticket-cell"> 8 </button><button class="box ticket-cell"> 18 </button><div class="box ticket-blank"></div><div class="box ticket-blank"></div><button class="box ticket-cell"> 43 </button><button class="box ticket-cell"> 52 </button><div class="box ticket-blank"></div><button class="box ticket-cell"> 70 </button><div class="box ticket-blank"></div></div><div class="ticket-row"><div class="box ticket-blank"></div><button class="box ticket-cell red"> 16 </button><div class="box ticket-blank"></div><button class="box ticket-cell"> 31 </button><button class="box ticket-cell"> 41 </button><button class="box ticket-cell"> 50 </button><button class="box ticket-cell red"> 69 </button><div class="box ticket-blank"></div><div class="box ticket-blank"></div></div></div>

<h2>Top Line</h2>
<div class="ticket"><div class="ticket-row"><div class="box ticket-blank"></div><button class="box ticket-cell red"> 11 </button><button class="box ticket-cell red"> 26 </button><button class="box ticket-cell red"> 37 </button><button class="box ticket-cell red"> 40 </button><div class="box ticket-blank"></div><div class="box ticket-blank"></div><div class="box ticket-blank"></div><button class="box ticket-cell red"> 86 </button></div><div class="ticket-row"><button class="box ticket-cell"> 8 </button><button class="box ticket-cell"> 18 </button><div class="box ticket-blank"></div><div class="box ticket-blank"></div><button class="box ticket-cell"> 43 </button><button class="box ticket-cell"> 52 </button><div class="box ticket-blank"></div><button class="box ticket-cell"> 70 </button><div class="box ticket-blank"></div></div><div class="ticket-row"><div class="box ticket-blank"></div><button class="box ticket-cell"> 16 </button><div class="box ticket-blank"></div><button class="box ticket-cell"> 31 </button><button class="box ticket-cell"> 41 </button><button class="box ticket-cell"> 50 </button><button class="box ticket-cell"> 69 </button><div class="box ticket-blank"></div><div class="box ticket-blank"></div></div></div>

<h2>Middle Line</h2>
<div class="ticket"><div class="ticket-row"><div class="box ticket-blank"></div><button class="box ticket-cell"> 11 </button><button class="box ticket-cell"> 26 </button><button class="box ticket-cell"> 37 </button><button class="box ticket-cell"> 40 </button><div class="box ticket-blank"></div><div class="box ticket-blank"></div><div class="box ticket-blank"></div><button class="box ticket-cell"> 86 </button></div><div class="ticket-row"><button class="box ticket-cell red"> 8 </button><button class="box ticket-cell red"> 18 </button><div class="box ticket-blank"></div><div class="box ticket-blank"></div><button class="box ticket-cell red"> 43 </button><button class="box ticket-cell red"> 52 </button><div class="box ticket-blank"></div><button class="box ticket-cell red"> 70 </button><div class="box ticket-blank"></div></div><div class="ticket-row"><div class="box ticket-blank"></div><button class="box ticket-cell"> 16 </button><div class="box ticket-blank"></div><button class="box ticket-cell"> 31 </button><button class="box ticket-cell"> 41 </button><button class="box ticket-cell"> 50 </button><button class="box ticket-cell"> 69 </button><div class="box ticket-blank"></div><div class="box ticket-blank"></div></div></div>

<h2>Bottom Line</h2>
<div class="ticket"><div class="ticket-row"><div class="box ticket-blank"></div><button class="box ticket-cell"> 11 </button><button class="box ticket-cell"> 26 </button><button class="box ticket-cell"> 37 </button><button class="box ticket-cell"> 40 </button><div class="box ticket-blank"></div><div class="box ticket-blank"></div><div class="box ticket-blank"></div><button class="box ticket-cell"> 86 </button></div><div class="ticket-row"><button class="box ticket-cell"> 8 </button><button class="box ticket-cell"> 18 </button><div class="box ticket-blank"></div><div class="box ticket-blank"></div><button class="box ticket-cell"> 43 </button><button class="box ticket-cell"> 52 </button><div class="box ticket-blank"></div><button class="box ticket-cell"> 70 </button><div class="box ticket-blank"></div></div><div class="ticket-row"><div class="box ticket-blank"></div><button class="box ticket-cell red"> 16 </button><div class="box ticket-blank"></div><button class="box ticket-cell red"> 31 </button><button class="box ticket-cell red"> 41 </button><button class="box ticket-cell red"> 50 </button><button class="box ticket-cell red"> 69 </button><div class="box ticket-blank"></div><div class="box ticket-blank"></div></div></div>

<h2>Full House</h2>
<div class="ticket"><div class="ticket-row"><div class="box ticket-blank"></div><button class="box ticket-cell red"> 11 </button><button class="box ticket-cell red"> 26 </button><button class="box ticket-cell red"> 37 </button><button class="box ticket-cell red"> 40 </button><div class="box ticket-blank"></div><div class="box ticket-blank"></div><div class="box ticket-blank"></div><button class="box ticket-cell red"> 86 </button></div><div class="ticket-row"><button class="box ticket-cell red"> 8 </button><button class="box ticket-cell red"> 18 </button><div class="box ticket-blank"></div><div class="box ticket-blank"></div><button class="box ticket-cell red"> 43 </button><button class="box ticket-cell red"> 52 </button><div class="box ticket-blank"></div><button class="box ticket-cell red"> 70 </button><div class="box ticket-blank"></div></div><div class="ticket-row"><div class="box ticket-blank"></div><button class="box ticket-cell red"> 16 </button><div class="box ticket-blank"></div><button class="box ticket-cell red"> 31 </button><button class="box ticket-cell red"> 41 </button><button class="box ticket-cell red"> 50 </button><button class="box ticket-cell red"> 69 </button><div class="box ticket-blank"></div><div class="box ticket-blank"></div></div></div>

<button class="back-btn" (click)="goHome()">Back to home</button>

      }
    </div>
  `,
  styles: `
    * { box-sizing: border-box; }
    body { margin: 0; }

    .cursor-pointer{
      cursor:pointer;
    }
    #full-flash{
    position:absolute;
    height: 100%;
    width:100%;
    max-width: 720px;
    max-height: 720px;
    text-align: center;
    z-index: 1;
    font-size: 25rem;
    background: #ff0000;
    align-items: center;
    padding: 5rem;
    transition:all 2s;
    border-radius:5px;
    opcaity:1;
    }
  #full-flash.fade-out{
    opacity:0;
  }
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

    .home-header { margin-top: 12vh; }

    .home-actions {
      display: flex;
      flex-direction: column;
      gap: 16px;
      width: 100%;
      max-width: 380px;
      margin-top: 24px;
    }

    .home-btn {
      display: flex;
      flex-direction: column;
      gap: 6px;
      padding: 20px 24px;
      text-align: left;
      color: #fff;
      border: none;
      border-radius: 12px;
      cursor: pointer;
      transition: transform 0.15s, background 0.2s;
    }

    .home-btn:hover:not(:disabled) { transform: translateY(-2px); }
    .home-btn:active:not(:disabled) { transform: scale(0.98); }
    .home-btn:disabled { background: #3a3f45; color: #9aa0a6; cursor: not-allowed; }

    .grid-btn { background: #1a73e8; }
    .grid-btn:hover:not(:disabled) { background: #1765cc; }
    .ticket-btn { background: #188038; }
    .ticket-btn:hover:not(:disabled) { background: #146c2e; }

    .home-btn-title { font-size: 17px; font-weight: 600; }
    .home-btn-sub { font-size: 13px; opacity: 0.85; }

    .start-btn, .back-btn {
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

    .back-btn { background: #3a3f45; }
    .start-btn:hover { background: #1765cc; }
    .back-btn:hover { background: #4a5058; }
    .start-btn:active, .back-btn:active { transform: scale(0.97); }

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
  readonly view = signal<View>('home');
  readonly ticket = signal<(Cell | null)[][]>([]);
  readonly cooldownLeft = signal(0);

  private timer: ReturnType<typeof setInterval> | null = null;
  private cooldownTimer: ReturnType<typeof setInterval> | null = null;
  private cooldownUntil = 0;
  showFullFlash = false;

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

  openRules(){
    this.view.set('rules');
  }
  
  openGame() {
    this.view.set('game');
  }

  goHome() {
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
    this.running.set(false);
    this.paused.set(false);
    this.activeGreen.set(0);
    this.current.set(0);
    this.redCells.set(new Set());
    window.speechSynthesis?.cancel();
    this.view.set('home');
  }

  openTicketFromHome() {
    if (this.cooldownLeft() > 0) return;
    this.ticket.set(this.buildTicket());
    this.startCooldown();
    this.view.set('ticket');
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
    this.timer = setInterval(() => this.pickNext(), 8000);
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
    this.timer = setInterval(() => this.pickNext(), 8000);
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
    const d = document.getElementById('full-flash');
    if(d){
      d.classList.remove("fade-out");
      setTimeout(()=>{
        d.classList.add("fade-out");
      },4000)
    }
  }

  private startCooldown() {
    this.cooldownUntil = Date.now() + 5 * 60 * 1000;
    this.cooldownLeft.set(300);
    this.clearCooldownTimer();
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
        idx.forEach(row => {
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
