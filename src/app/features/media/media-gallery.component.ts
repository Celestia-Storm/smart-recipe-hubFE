import { Component, Input, OnChanges, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { MediaService } from '../../core/services/media.service';
import { MediaItem } from '../../core/models/media';
import { environment } from '../../../environments/environment';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-media-gallery',
  standalone: true,
  imports: [CommonModule, DatePipe],
  templateUrl: './media-gallery.component.html',
  styleUrl: './media-gallery.component.scss'
})
export class MediaGalleryComponent implements OnChanges {
  @Input() recipeId: string | null | undefined = null;

  readonly mediaItems = signal<MediaItem[]>([]);
  readonly isLoading = signal(false);
  readonly selectedMedia = signal<MediaItem | null>(null);
  readonly failedThumbnails = new Map<string, boolean>();
  readonly refreshTokens = new Map<string, number>();

  constructor(private mediaService: MediaService, private toastService: ToastService) {}

  ngOnChanges(): void {
    if (this.recipeId) {
      this.fetchMedia();
    }
  }

  fetchMedia(): void {
    if (!this.recipeId) {
      return;
    }

    this.isLoading.set(true);
    this.mediaService.listByRecipe(this.recipeId).subscribe({
      next: (media) => {
        this.mediaItems.set(media ?? []);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }

  openViewer(item: MediaItem): void {
    this.selectedMedia.set(item);
  }

  closeViewer(): void {
    this.selectedMedia.set(null);
  }

  deleteMedia(item: MediaItem): void {
    this.mediaService.delete(item.id).subscribe({
      next: () => {
        this.toastService.success('Media deleted.');
        this.fetchMedia();
      }
    });
  }

  getThumbnailUrl(item: MediaItem): string {
    if (item.thumbnailUrl) {
      return item.thumbnailUrl;
    }

    const fileName = item.fileName || '';
    const baseName = fileName.includes('.') ? fileName.slice(0, fileName.lastIndexOf('.')) : fileName;
    const thumbName = `thumb_${baseName}.jpg`;
    const token = this.refreshTokens.get(item.id);
    return this.buildAssetUrl(environment.THUMBNAIL_BASE_URL, thumbName, token ? { t: token } : undefined);
  }

  getPreviewUrl(item: MediaItem): string {
    if (item.blobUrl) {
      return item.blobUrl;
    }

    return this.buildAssetUrl(environment.RAW_MEDIA_BASE_URL, item.fileName) || this.getThumbnailUrl(item);
  }

  markThumbnailError(item: MediaItem): void {
    if (!this.failedThumbnails.has(item.id)) {
      this.failedThumbnails.set(item.id, true);
    }
  }

  refreshThumbnail(item: MediaItem): void {
    this.failedThumbnails.delete(item.id);
    this.refreshTokens.set(item.id, Date.now());
  }

  isThumbnailFailed(item: MediaItem): boolean {
    if (!item.thumbnailUrl && !environment.THUMBNAIL_BASE_URL) {
      return true;
    }

    return this.failedThumbnails.get(item.id) ?? false;
  }

  private buildAssetUrl(
    baseUrl: string,
    fileName: string,
    extraParams?: Record<string, string | number>
  ): string {
    if (!baseUrl || !fileName) {
      return '';
    }

    const [basePath, query] = baseUrl.split('?');
    const normalizedBase = basePath.endsWith('/') ? basePath.slice(0, -1) : basePath;
    const fileUrl = `${normalizedBase}/${fileName}`;

    const extraQuery = extraParams
      ? Object.entries(extraParams)
          .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
          .join('&')
      : '';

    const combined = [query, extraQuery].filter(Boolean).join('&');
    return combined ? `${fileUrl}?${combined}` : fileUrl;
  }
}
