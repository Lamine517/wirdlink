import { Injectable, inject } from '@angular/core';
import { TasbihOptions } from './tasbih-options';

/** Two soft notes at the goal: browsers on iPhone cannot be relied on to vibrate. */
@Injectable({ providedIn: 'root' })
export class GoalSound {
  private readonly options = inject(TasbihOptions);
  private audio?: AudioContext;

  play(): void {
    if (!this.options.sound() || typeof AudioContext === 'undefined') return;
    try {
      this.audio ??= new AudioContext();
      const audio = this.audio;
      audio.resume().catch(() => undefined);
      [660, 880].forEach((frequency, index) => {
        const start = audio.currentTime + index * 0.22;
        const tone = audio.createOscillator();
        const volume = audio.createGain();
        tone.frequency.value = frequency;
        volume.gain.setValueAtTime(0.0001, start);
        volume.gain.exponentialRampToValueAtTime(0.35, start + 0.02);
        volume.gain.exponentialRampToValueAtTime(0.0001, start + 0.9);
        tone.connect(volume).connect(audio.destination);
        tone.start(start);
        tone.stop(start + 1);
      });
    } catch {
      /* Without sound, the goal is still shown on screen. */
    }
  }
}
