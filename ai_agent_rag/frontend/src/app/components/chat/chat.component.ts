import { Component, ElementRef, OnInit, ViewChild, Input, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { ChatService } from '../../services/chat.service';
import { ChatMessage } from '../../models/chat.model';
import { ChatHistoryService, ChatSession } from '../../services/chat-history.service';
import { FileService } from '../../services/file.service';
import { VoiceService } from '../../services/voice.service';
import { Subscription } from 'rxjs';

import { MarkdownComponent } from 'ngx-markdown';
import {
  LucideBot,
  LucideUser,
  LucideVolume2,
  LucideVolumeX,
  LucideSquare,
  LucideSettings,
  LucideCopy,
  LucideRefreshCcw,
  LucideChevronLeft,
  LucideChevronRight,
  LucidePaperclip,
  LucideMic,
  LucideSend,
  LucideX,
  LucideFile
} from '@lucide/angular';

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MarkdownComponent,
    LucideBot,
    LucideUser,
    LucideVolume2,
    LucideVolumeX,
    LucideSquare,
    LucideSettings,
    LucideCopy,
    LucideRefreshCcw,
    LucideChevronLeft,
    LucideChevronRight,
    LucidePaperclip,
    LucideMic,
    LucideSend,
    LucideX,
    LucideFile
  ],
  templateUrl: './chat.component.html',
  styleUrls: ['./chat.component.css']
})
export class ChatComponent implements OnInit, OnDestroy {
  @Input() selectedProvider: string = 'mistral';
  @Input() currentLang: string = 'en-US';
  @ViewChild('scrollContainer') private scrollContainer!: ElementRef;
  @ViewChild('fileInput') private fileInput!: ElementRef;

  activeSession: ChatSession | null = null;
  currentQuestion: string = '';
  isLoading: boolean = false;
  isStreaming: boolean = false;
  isListening: boolean = false;
  isVoiceOutputEnabled: boolean = true;
  showVoiceSettings: boolean = false;

  stagedFiles: File[] = [];

  /** The AbortController returned by ChatService.askStream() */
  private streamAbortController: AbortController | null = null;
  private subscription: Subscription = new Subscription();
  private recognition: any;

  constructor(
    private chatService: ChatService,
    private historyService: ChatHistoryService,
    private fileService: FileService,
    private sanitizer: DomSanitizer,
    public voiceService: VoiceService
  ) {
    this.initSpeechRecognition();
  }

  ngOnInit() {
    this.subscription.add(
      this.historyService.getActiveSession().subscribe(session => {
        this.activeSession = session;
        this.scrollToBottom();
      })
    );
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
    this.stopResponse();
  }

  sendMessage() {
    if ((!this.currentQuestion.trim() && this.stagedFiles.length === 0) || !this.activeSession) return;

    if (this.stagedFiles.length > 0) {
      this.uploadStagedFiles();
    }

    const userMsg: ChatMessage = {
      question: this.currentQuestion,
      answer: '',
      isUser: true,
      sessionId: this.activeSession.id,
      model: this.selectedProvider
    };

    this.activeSession.messages.push(userMsg);
    const question = this.currentQuestion;
    this.currentQuestion = '';
    this.isLoading = true;
    this.isStreaming = true;
    this.scrollToBottom();

    // Create an empty AI message that will be filled token-by-token
    const aiMsg: ChatMessage = {
      question: question, // Store the question for regeneration
      answer: '',
      responses: [''],
      currentIndex: 0,
      isUser: false,
      sessionId: this.activeSession.id,
      model: this.selectedProvider
    };
    this.activeSession.messages.push(aiMsg);

    this.streamAbortController = this.chatService.askStream(
      question,
      this.activeSession.id,
      (token: string) => {
        // Append each token to the live AI message
        aiMsg.answer += token;
        aiMsg.responses![aiMsg.currentIndex!] = aiMsg.answer;
        this.scrollToBottom();
      },
      () => {
        // Stream completed
        aiMsg.answer = this.normalizeText(aiMsg.answer);
        aiMsg.responses![aiMsg.currentIndex!] = aiMsg.answer;
        this.isLoading = false;
        this.isStreaming = false;
        this.historyService.updateSession(this.activeSession!);
        if (this.isVoiceOutputEnabled) {
          this.speak(aiMsg.answer);
        }
      },
      (err: any) => {
        console.error('Stream error:', err);
        this.isLoading = false;
        this.isStreaming = false;
      }
    );
  }

  /** Stop the active AI stream */
  stopResponse() {
    if (this.streamAbortController) {
      this.streamAbortController.abort();
      this.streamAbortController = null;
    }
    this.isLoading = false;
    this.isStreaming = false;
  }

  onFileAdded(event: any) {
    const files = event.target.files;
    for (let i = 0; i < files.length; i++) {
      this.stagedFiles.push(files[i]);
    }
  }

  removeStagedFile(index: number) {
    this.stagedFiles.splice(index, 1);
  }

  private uploadStagedFiles() {
    this.stagedFiles.forEach(file => {
      this.fileService.upload(file).subscribe();
    });
    this.stagedFiles = [];
  }

  copyToClipboard(text: string) {
    navigator.clipboard.writeText(text);
  }

  regenerateResponse(msg: ChatMessage) {
    if (msg.isUser) return;
    
    const question = msg.question;
    if (!question) return;

    this.stopResponse();
    
    msg.answer = '';
    if (!msg.responses) msg.responses = [msg.answer];
    msg.responses.push('');
    msg.currentIndex = msg.responses.length - 1;

    this.isLoading = true;
    this.isStreaming = true;
    this.scrollToBottom();

    this.streamAbortController = this.chatService.askStream(
      question,
      this.activeSession!.id,
      (token: string) => {
        msg.answer += token;
        msg.responses![msg.currentIndex!] = msg.answer;
        this.scrollToBottom();
      },
      () => {
        msg.answer = this.normalizeText(msg.answer);
        msg.responses![msg.currentIndex!] = msg.answer;
        this.isLoading = false;
        this.isStreaming = false;
        this.historyService.updateSession(this.activeSession!);
        if (this.isVoiceOutputEnabled) {
          this.speak(msg.answer);
        }
      },
      (err: any) => {
        console.error('Regeneration error:', err);
        this.isLoading = false;
        this.isStreaming = false;
      }
    );
  }

  navigateResponse(msg: ChatMessage, delta: number) {
    if (!msg.responses || msg.responses.length <= 1) return;
    
    let newIndex = (msg.currentIndex || 0) + delta;
    if (newIndex < 0) newIndex = 0;
    if (newIndex >= msg.responses.length) newIndex = msg.responses.length - 1;
    
    msg.currentIndex = newIndex;
    msg.answer = msg.responses[newIndex];
  }

  private scrollToBottom(): void {
    // Small delay to ensure DOM is updated. We use requestAnimationFrame for smoother UI updates.
    requestAnimationFrame(() => {
      if (this.scrollContainer) {
        const el = this.scrollContainer.nativeElement;
        el.scrollTo({
            top: el.scrollHeight,
            behavior: 'smooth'
        });
      }
    });
  }

  isVoiceSupported: boolean = false;

  private initSpeechRecognition() {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      this.isVoiceSupported = true;
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = false;
      this.recognition.interimResults = false;

      this.recognition.onresult = (event: any) => {
        const text = event.results[0][0].transcript;
        if (text) {
          this.currentQuestion = text;
          this.isListening = false;
          this.sendMessage();
        }
      };

      this.recognition.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        if (event.error === 'not-allowed') {
          alert('Microphone access denied. Please check your browser settings.');
        } else if (event.error === 'network') {
          alert('Speech recognition requires an internet connection.');
        }
        this.isListening = false;
      };

      this.recognition.onend = () => {
        this.isListening = false;
      };
    } else {
      this.isVoiceSupported = false;
      console.warn('Speech recognition not supported in this browser.');
    }
  }

  toggleVoiceInput() {
    if (!this.isVoiceSupported) {
      alert('Speech recognition is not supported in this browser. Try Chrome or Edge.');
      return;
    }

    if (this.isListening) {
      this.recognition.stop();
      this.isListening = false;
    } else {
      try {
        this.recognition.lang = this.currentLang || 'en-US';
        this.recognition.start();
        this.isListening = true;
      } catch (err) {
        console.error('Start error:', err);
        this.isListening = false;
      }
    }
  }

  toggleVoiceOutput() {
    this.isVoiceOutputEnabled = !this.isVoiceOutputEnabled;
    if (!this.isVoiceOutputEnabled) {
      this.voiceService.cancel();
    }
  }

  stopVoice() {
    this.voiceService.cancel();
  }

  get isSpeaking(): boolean {
      return this.voiceService.isSpeaking();
  }

  get availableVoices() {
      return this.voiceService.getAvailableVoices(this.currentLang);
  }

  onVoiceChange(event: any) {
      const voiceName = event.target.value;
      const voice = this.availableVoices.find(v => v.name === voiceName);
      if (voice) {
          this.voiceService.setVoice(voice);
      }
  }

  speak(text: string) {
    if (this.isVoiceOutputEnabled) {
      // Nettoyer le Markdown pour la synthèse vocale
      const cleanText = text
        .replace(/##\s+/g, '')        // Supprimer les titres
        .replace(/[-*]\s+/g, '')      // Supprimer les puces
        .replace(/\*\*/g, '')         // Supprimer le gras
        .replace(/<[^>]*>/g, '');     // Supprimer l'éventuel HTML
      
      this.voiceService.speak(cleanText, this.currentLang);
    }
  }

  private normalizeText(text: string): string {
    if (!text) return '';

    let normalized = text;

    // 1. Add missing spaces after punctuation if followed by a letter
    normalized = normalized.replace(/([.,!?;:])([a-zA-Z])/g, '$1 $2');

    // 2. Add spaces in camelCase words focus on lowercase followed by uppercase
    normalized = normalized.replace(/([a-z])([A-Z])/g, '$1 $2');

    // 3. Fix specific common mangled words from document extraction
    const manualFixes = [
      { find: /appearsto/gi, replace: 'appears to' },
      { find: /textfrom/gi, replace: 'text from' },
      { find: /seemsto/gi, replace: 'seems to' },
      { find: /basedon/gi, replace: 'based on' },
      { find: /relatedto/gi, replace: 'related to' },
      { find: /isBased/gi, replace: 'is based' },
      { find: /theAI/gi, replace: 'the AI' },
      { find: /userIs/gi, replace: 'user is' },
      { find: /aiAssistant/gi, replace: 'AI assistant' },
      { find: /forExample/gi, replace: 'for example' },
      { find: /inOrder/gi, replace: 'in order' }
    ];
    
    manualFixes.forEach(fix => {
      normalized = normalized.replace(fix.find, fix.replace);
    });

    return normalized;
  }

  formatText(text: string): SafeHtml {
    if (!text) return '';

    let formatted = text;

    // 1. Detect and style labels (Overview:, Key points:, etc.)
    // We add a div to force a line break before the label for a clean look
    const labels = [
      'Overview:', 'Main features:', 'Key points:', 'Main points:', 
      'How it Works:', 'Example:', 'Summary:', 'Goal:', 'Description:'
    ];
    
    labels.forEach(label => {
      const regex = new RegExp(`(${label})`, 'gi');
      formatted = formatted.replace(regex, '<div class="formatted-label">$1</div>');
    });

    // 1b. Fix common joined words from mangled PDF text (e.g. "appearsto", "textfrom")
    const joinedWords = [
      { find: /appearsto/gi, replace: 'appears to' },
      { find: /textfrom/gi, replace: 'text from' },
      { find: /seemsto/gi, replace: 'seems to' },
      { find: /outlinedifferent/gi, replace: 'outline different' },
      { find: /unreadabledue/gi, replace: 'unreadable due' },
      { find: /formattingissues/gi, replace: 'formatting issues' },
      { find: /relatedto/gi, replace: 'related to' },
      { find: /basedon/gi, replace: 'based on' },
      { find: /fieldsof/gi, replace: 'fields of' },
      { find: /systemfor/gi, replace: 'system for' },
      { find: /academicactivities/gi, replace: 'academic activities' },
      { find: /extractedfrom/gi, replace: 'extracted from' },
      { find: /variousfeatures/gi, replace: 'various features' },
      { find: /differentfunctionalities/gi, replace: 'different functionalities' }
    ];
    joinedWords.forEach(jw => {
      formatted = formatted.replace(jw.find, jw.replace);
    });

    // 2. Handle Bullet Points (*)
    // Replace asterisks with a styled div. Since they are block elements, 
    // they naturally start on new lines.
    formatted = formatted.replace(/\n?\s*\*\s*/g, '<div class="formatted-list-item">• ');

    // 3. Handle remaining newlines
    formatted = formatted.replace(/\n/g, '<br/>');

    return this.sanitizer.bypassSecurityTrustHtml(formatted);
  }
}
