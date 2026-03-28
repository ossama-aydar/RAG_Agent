import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-model-selector',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './model-selector.component.html',
  styleUrls: ['./model-selector.component.css']
})
export class ModelSelectorComponent {
  selectedProvider: string = 'mistral';
  @Output() providerChange = new EventEmitter<string>();

  onProviderChange() {
    this.providerChange.emit(this.selectedProvider);
  }
}
