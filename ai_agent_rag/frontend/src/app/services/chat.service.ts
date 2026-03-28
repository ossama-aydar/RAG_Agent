import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ChatMessage, ChatRequest, ChatResponse } from '../models/chat.model';

@Injectable({
  providedIn: 'root'
})
export class ChatService {
  private apiUrl = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  ask(question: string, sessionId: string): Observable<ChatResponse> {
    const body: ChatRequest = { question, sessionId };
    return this.http.post<ChatResponse>(`${this.apiUrl}/chat/ask`, body);
  }

  /**
   * Streaming version that uses the Fetch API to consume SSE tokens
   * from the /api/chat/stream endpoint.
   * Returns an AbortController so the caller can cancel the request.
   */
  askStream(
    question: string,
    sessionId: string,
    onToken: (token: string) => void,
    onComplete: () => void,
    onError: (err: any) => void
  ): AbortController {
    const controller = new AbortController();

    fetch(`${this.apiUrl}/chat/stream`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'text/event-stream'
      },
      body: JSON.stringify({ question, sessionId }),
      signal: controller.signal
    })
    .then(response => {
      if (!response.body) { onError('No response body'); return; }
      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      const read = () => {
        reader.read().then(({ done, value }) => {
          if (done) { onComplete(); return; }
          const chunk = decoder.decode(value, { stream: true });
          // SSE format: lines may be "data: <token>\n\n"
          const lines = chunk.split('\n');
          lines.forEach(line => {
            if (line.startsWith('data:')) {
              const token = line.replace(/^data:\s?/, '');
              if (token && token !== '[DONE]') {
                onToken(token);
              }
            } else if (line.trim() && !line.startsWith(':')) {
              // Plain text chunks (non-SSE format from Spring)
              onToken(line);
            }
          });
          read();
        }).catch(err => {
          if (err.name !== 'AbortError') { onError(err); }
          onComplete();
        });
      };
      read();
    })
    .catch(err => {
      if (err.name !== 'AbortError') { onError(err); }
    });

    return controller;
  }

  getHistory(sessionId: string): Observable<ChatMessage[]> {
    return this.http.get<ChatMessage[]>(`${this.apiUrl}/history/${sessionId}`);
  }

  clearHistory(sessionId: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/history/${sessionId}`);
  }
}
