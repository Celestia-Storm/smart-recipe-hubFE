import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Recipe } from '../models/recipe';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class RecipesService {
  constructor(private api: ApiService) {}

  list(): Observable<Recipe[]> {
    return this.api.get<Recipe[]>(environment.RECIPE_LIST_URL);
  }

  get(id: string): Observable<Recipe> {
    return this.api.get<Recipe>(environment.RECIPE_GET_URL, { id });
  }

  create(recipe: Partial<Recipe>): Observable<Recipe> {
    return this.api.post<Recipe>(environment.RECIPE_CREATE_URL, recipe);
  }

  update(id: string, recipe: Partial<Recipe>): Observable<Recipe> {
    return this.api.put<Recipe>(environment.RECIPE_UPDATE_URL, recipe, { id });
  }

  delete(id: string): Observable<void> {
    return this.api.delete<void>(environment.RECIPE_DELETE_URL, { id });
  }
}
