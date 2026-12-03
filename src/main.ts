import { Component, OnDestroy, OnInit, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';

@Component({
  selector: 'app-root',
  template: `
    <div class="page">
      <header>
        <h1>Number Flash</h1>
        <p class="status">
          @if (current() === 0) {
            Press start to begin
          } @else {
            Number <strong>{{ current() }}</strong> is up
          }
        </p>
      </header>

      <button class="start-btn" (click)="toggle()">
        {{ running() ? 'Stop' : 'Start' }}
      </button>

      <div class="grid">
        @for (cell of cells; track cell.n) {
          <div
            class="box"
            [class.green]="cell.n === activeGreen()"
            [class.red]="cell.n === activeRed()"
          >
            {{ cell.n }}
          </div>
        }
      </div>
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

    .start-btn {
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

    .start-btn:hover { background: #1765cc; }
    .start-btn:active { transform: scale(0.97); }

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

    @keyframes flash {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.35; }
    }
  `,
})
export class App implements OnInit, OnDestroy {
  readonly cells = Array.from({ length: 100 }, (_, i) => ({ n: i + 1 }));
  readonly activeGreen = signal(0);
  readonly activeRed = signal(0);
  readonly current = signal(0);
  readonly running = signal(false);

  private timer: ReturnType<typeof setInterval> | null = null;

  ngOnInit() {
    window.speechSynthesis?.getVoices();
  }

  toggle() {
    if (this.running()) {
      this.stop();
    } else {
      this.running.set(true);
      this.pickNext();
      this.timer = setInterval(() => this.pickNext(), 5000);
    }
  }

  private pickNext() {
    const prev = this.current();
    this.activeRed.set(prev);

    let next = prev;
    while (next === prev) {
      next = Math.floor(Math.random() * 100) + 1;
    }

    this.activeGreen.set(next);
    this.current.set(next);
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

  private stop() {
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
    this.running.set(false);
    this.activeGreen.set(0);
    this.activeRed.set(0);
    this.current.set(0);
    window.speechSynthesis?.cancel();
  }

  ngOnDestroy() {
    this.stop();
  }
}

bootstrapApplication(App);
