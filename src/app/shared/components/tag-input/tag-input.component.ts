import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-tag-input',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './tag-input.component.html',
  styleUrl: './tag-input.component.scss'
})
export class TagInputComponent {
  @Input() tags: string[] = [];
  @Input() placeholder = 'Add a tag and press Enter';
  @Output() tagsChange = new EventEmitter<string[]>();

  tagValue = '';

  addTag(): void {
    const trimmed = this.tagValue.trim();
    if (!trimmed) {
      return;
    }

    const nextTags = trimmed
      .split(',')
      .map((tag) => tag.trim())
      .filter((tag) => tag.length > 0);

    const updated = Array.from(new Set([...(this.tags ?? []), ...nextTags]));
    this.tags = updated;
    this.tagsChange.emit(updated);
    this.tagValue = '';
  }

  removeTag(tag: string): void {
    const updated = (this.tags ?? []).filter((item) => item !== tag);
    this.tags = updated;
    this.tagsChange.emit(updated);
  }

  onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      this.addTag();
    }
  }
}
