import { Component } from '@angular/core';
import { SidebarComponent } from './components/sidebar/sidebar.component';
import { ChatComponent } from './components/chat/chat.component';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, SidebarComponent, ChatComponent],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  selectedProvider: string = 'mistral';
  currentLang: string = 'en-US';

  onModelChange(model: string) {
    this.selectedProvider = model;
  }

  onLangChange(lang: string) {
    this.currentLang = lang;
  }
}
