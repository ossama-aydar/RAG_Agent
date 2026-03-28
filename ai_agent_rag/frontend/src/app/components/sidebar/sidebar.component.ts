import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChatHistoryService, ChatSession } from '../../services/chat-history.service';
import {
  LucideMessageSquare,
  LucideGraduationCap,
  LucidePlus,
  LucideX
} from '@lucide/angular';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideMessageSquare, LucideGraduationCap, LucidePlus, LucideX],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css']
})
export class SidebarComponent implements OnInit {
  sessions: ChatSession[] = [];
  activeSession: ChatSession | null = null;
  
  @Output() modelChange = new EventEmitter<string>();
  @Output() langChange = new EventEmitter<string>();

  selectedModel: string = 'mistral';
  selectedLang: string = 'en-US';

  constructor(private historyService: ChatHistoryService) {}

  ngOnInit() {
    this.historyService.getSessions().subscribe(sessions => {
      this.sessions = sessions;
    });
    this.historyService.getActiveSession().subscribe(session => {
      this.activeSession = session;
      if (session) {
        this.selectedModel = session.model;
      }
    });

    // Create a new chat if none exist
    if (this.sessions.length === 0) {
      this.createNewChat();
    }
  }

  createNewChat() {
    this.historyService.createNewChat(this.selectedModel);
  }

  selectSession(sessionId: string) {
    this.historyService.setActiveSession(sessionId);
  }

  deleteSession(event: Event, sessionId: string) {
    event.stopPropagation();
    this.historyService.deleteSession(sessionId);
  }

  onModelChange() {
    this.modelChange.emit(this.selectedModel);
    if (this.activeSession) {
      this.activeSession.model = this.selectedModel;
      this.historyService.updateSession(this.activeSession);
    }
  }

  onLangChange() {
    this.langChange.emit(this.selectedLang);
  }
}
