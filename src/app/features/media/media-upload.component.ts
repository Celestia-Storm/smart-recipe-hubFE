import { Component, EventEmitter, Input, Output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MediaService } from '../../core/services/media.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-media-upload',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './media-upload.component.html',
  styleUrl: './media-upload.component.scss'
})
export class MediaUploadComponent {
  @Input() recipeId: string | null | undefined = null;
  @Output() uploaded = new EventEmitter<void>();

  readonly isUploading = signal(false);
  readonly isDragOver = signal(false);
  readonly maxSizeMb = 5;

  constructor(private mediaService: MediaService, private toastService: ToastService) {}

  onFileSelected(event: Event): void {
    if (this.isUploading()) {
      return;
    }

    const input = event.target as HTMLInputElement;
    if (!input.files?.length) {
      return;
    }

    this.handleFile(input.files[0]);
    input.value = '';
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver.set(false);
    if (this.isUploading()) {
      return;
    }
    const file = event.dataTransfer?.files?.[0];
    if (file) {
      this.handleFile(file);
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver.set(true);
  }

  onDragLeave(): void {
    this.isDragOver.set(false);
  }

  private handleFile(file: File): void {
    if (!this.recipeId) {
      this.toastService.warning('Select a recipe before uploading.');
      return;
    }

    if (!file.type.startsWith('image/')) {
      this.toastService.warning('Only image files are supported.');
      return;
    }

    const maxBytes = this.maxSizeMb * 1024 * 1024;
    if (file.size > maxBytes) {
      this.toastService.warning(`File must be smaller than ${this.maxSizeMb}MB.`);
      return;
    }

    this.isUploading.set(true);
    const reader = new FileReader();

    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.includes('base64,') ? result.split('base64,')[1] : result;
      this.mediaService.upload({
        recipeId: this.recipeId!,
        fileName: file.name,
        fileContent: base64
      }).subscribe({
        next: () => {
          this.isUploading.set(false);
          this.toastService.success('Media uploaded.');
          this.uploaded.emit();
        },
        error: () => this.isUploading.set(false)
      });
    };

    reader.onerror = () => {
      this.toastService.error('Failed to read the file.');
      this.isUploading.set(false);
    };

    reader.readAsDataURL(file);
  }
}
