import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { MediaItem } from '../models/media';
import { ApiService } from './api.service';

export interface MediaUploadPayload {
  recipeId: string;
  fileName: string;
  fileContent: string;
}

@Injectable({ providedIn: 'root' })
export class MediaService {
  constructor(private api: ApiService) {}

  listByRecipe(recipeId: string): Observable<MediaItem[]> {
    return this.api.get<MediaItem[]>(environment.MEDIA_LIST_BY_RECIPE_URL, { recipeId });
  }

  upload(payload: MediaUploadPayload): Observable<MediaItem> {
    return this.api.post<MediaItem>(environment.MEDIA_UPLOAD_URL, payload);
  }

  get(id: string): Observable<MediaItem> {
    return this.api.get<MediaItem>(environment.MEDIA_GET_URL, { id });
  }

  delete(id: string): Observable<void> {
    return this.api.delete<void>(environment.MEDIA_DELETE_URL, { id });
  }
}
