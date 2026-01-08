import { Routes } from '@angular/router';
import { HomeComponent } from './features/home/home.component';
import { RecipesListComponent } from './features/recipes/recipes-list.component';
import { RecipeFormComponent } from './features/recipes/recipe-form.component';
import { RecipeDetailsComponent } from './features/recipes/recipe-details.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'recipes', component: RecipesListComponent },
  { path: 'recipes/new', component: RecipeFormComponent },
  { path: 'recipes/:id/edit', component: RecipeFormComponent },
  { path: 'recipes/:id', component: RecipeDetailsComponent },
  { path: '**', redirectTo: '' }
];
