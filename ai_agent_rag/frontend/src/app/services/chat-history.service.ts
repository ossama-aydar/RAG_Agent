import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { ChatMessage } from '../models/chat.model';

export interface ChatSession {
  id: string;
  title: string;
  timestamp: Date;
  messages: ChatMessage[];
  model: string;
}

@Injectable({
  providedIn: 'root'
})
export class ChatHistoryService {
  private readonly STORAGE_KEY = 'vocal_agent_chats';
  private sessionsSubject = new BehaviorSubject<ChatSession[]>([]);
  private activeSessionSubject = new BehaviorSubject<ChatSession | null>(null);

  constructor() {
    this.loadFromStorage();
  }

  getSessions(): Observable<ChatSession[]> {
    return this.sessionsSubject.asObservable();
  }

  getActiveSession(): Observable<ChatSession | null> {
    return this.activeSessionSubject.asObservable();
  }

  private loadFromStorage() {
    const data = localStorage.getItem(this.STORAGE_KEY);
    if (data) {
      try {
        const sessions = JSON.parse(data).map((s: any) => ({
          ...s,
          timestamp: new Date(s.timestamp)
        }));
        this.sessionsSubject.next(sessions);
        if (sessions.length > 0) {
          this.activeSessionSubject.next(sessions[0]);
        }
      } catch (e) {
        console.error('Error loading chat history', e);
      }
    }
  }

  private saveToStorage(sessions: ChatSession[]) {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(sessions));
    this.sessionsSubject.next(sessions);
  }

  createNewChat(model: string = 'mistral'): ChatSession {
    const newSession: ChatSession = {
      id: 'session-' + Math.random().toString(36).substr(2, 9),
      title: 'New Chat',
      timestamp: new Date(),
      messages: [],
      model: model
    };

    const currentSessions = this.sessionsSubject.getValue();
    const updatedSessions = [newSession, ...currentSessions];
    this.saveToStorage(updatedSessions);
    this.activeSessionSubject.next(newSession);
    return newSession;
  }

  updateSession(session: ChatSession) {
    const currentSessions = this.sessionsSubject.getValue();
    const index = currentSessions.findIndex(s => s.id === session.id);
    if (index !== -1) {
      // Update title if it's the first message and it has "New Chat" title
      if (session.messages.length > 0 && session.title === 'New Chat') {
        const firstQuestion = session.messages[0].question;
        // Clean up the first question for the title
        let title = firstQuestion.trim();
        if (title.length > 40) {
          title = title.substring(0, 40) + '...';
        }
        session.title = title || 'Untitled Chat';
      }
      currentSessions[index] = { ...session, timestamp: new Date() };
      this.saveToStorage(currentSessions);
      this.activeSessionSubject.next(session);
    }
  }

  setActiveSession(sessionId: string) {
    const session = this.sessionsSubject.getValue().find(s => s.id === sessionId);
    if (session) {
      this.activeSessionSubject.next(session);
    }
  }

  deleteSession(sessionId: string) {
    const currentSessions = this.sessionsSubject.getValue();
    const updatedSessions = currentSessions.filter(s => s.id !== sessionId);
    this.saveToStorage(updatedSessions);
    
    const active = this.activeSessionSubject.getValue();
    if (active && active.id === sessionId) {
      this.activeSessionSubject.next(updatedSessions.length > 0 ? updatedSessions[0] : null);
    }
  }

  clearAll() {
    this.saveToStorage([]);
    this.activeSessionSubject.next(null);
  }
}
