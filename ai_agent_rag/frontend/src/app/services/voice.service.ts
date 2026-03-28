import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class VoiceService {
  private synth: SpeechSynthesis;
  private voices: SpeechSynthesisVoice[] = [];
  private selectedVoice: SpeechSynthesisVoice | null = null;
  private _rate: number = 1.0;
  private _pitch: number = 1.0;

  constructor() {
    this.synth = window.speechSynthesis;
    this.loadVoices();
    if (typeof window !== 'undefined' && window.speechSynthesis) {
        if (this.synth.onvoiceschanged !== undefined) {
          this.synth.onvoiceschanged = () => this.loadVoices();
        }
    }
  }

  private loadVoices() {
    this.voices = this.synth.getVoices();
  }

  getAvailableVoices(lang: string = 'en-US'): SpeechSynthesisVoice[] {
    // Basic filtering to match the language prefix (e.g., 'en' for 'en-US')
    const langPrefix = lang.split('-')[0].toLowerCase();
    return this.voices.filter(v => v.lang.toLowerCase().startsWith(langPrefix));
  }

  getVoice(): SpeechSynthesisVoice | null {
    return this.selectedVoice;
  }

  setVoice(voice: SpeechSynthesisVoice | null) {
    this.selectedVoice = voice;
  }

  get rate(): number { return this._rate; }
  set rate(val: number) { this._rate = val; }

  get pitch(): number { return this._pitch; }
  set pitch(val: number) { this._pitch = val; }

  speak(text: string, lang: string = 'en-US') {
    this.cancel();
    if (!text) return;

    const utterance = new SpeechSynthesisUtterance(text);
    
    // Auto-select a voice if none is explicitly set
    if (this.selectedVoice) {
      utterance.voice = this.selectedVoice;
    } else {
      const preferred = this.getAvailableVoices(lang);
      if (preferred.length > 0) {
        // Heuristic: Prefer "Google" or "Microsoft Online" voices as they usually sound more natural
        const highQuality = preferred.find(v => 
            v.name.includes('Google') || 
            v.name.includes('Natural') || 
            v.name.includes('Online')
        );
        utterance.voice = highQuality || preferred[0];
      }
    }

    utterance.lang = lang;
    utterance.rate = this._rate;
    utterance.pitch = this._pitch;
    
    this.synth.speak(utterance);
  }

  cancel() {
    if (this.synth) {
      this.synth.cancel();
    }
  }

  isSpeaking(): boolean {
    return this.synth ? this.synth.speaking : false;
  }
}
