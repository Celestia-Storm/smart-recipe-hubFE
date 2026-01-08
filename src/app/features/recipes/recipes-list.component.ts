import { Component, OnInit, computed, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { RecipesService } from '../../core/services/recipes.service';
import { Recipe } from '../../core/models/recipe';

@Component({
  selector: 'app-recipes-list',
  standalone: true,
  imports: [CommonModule, RouterLink, DatePipe],
  templateUrl: './recipes-list.component.html',
  styleUrl: './recipes-list.component.scss'
})
export class RecipesListComponent implements OnInit {
  readonly recipes = signal<Recipe[]>([]);
  readonly isLoading = signal(true);
  readonly searchTerm = signal('');
  readonly sortMode = signal<'created-desc' | 'created-asc' | 'title-asc'>('created-desc');

  readonly filteredRecipes = computed(() => {
    const term = this.searchTerm().toLowerCase();
    const sorted = [...this.recipes()].filter((recipe) => {
      const inTitle = recipe.title?.toLowerCase().includes(term);
      const inTags = (recipe.tags ?? []).some((tag) => tag.toLowerCase().includes(term));
      return term.length === 0 || inTitle || inTags;
    });

    const sortMode = this.sortMode();
    if (sortMode === 'title-asc') {
      return sorted.sort((a, b) => a.title.localeCompare(b.title));
    }

    return sorted.sort((a, b) => {
      const aDate = new Date(a.createdAt ?? a.updatedAt ?? 0).getTime();
      const bDate = new Date(b.createdAt ?? b.updatedAt ?? 0).getTime();
      return sortMode === 'created-asc' ? aDate - bDate : bDate - aDate;
    });
  });

  constructor(private recipesService: RecipesService) {}

  ngOnInit(): void {
    this.loadRecipes();
  }

  loadRecipes(): void {
    this.isLoading.set(true);
    this.recipesService.list().subscribe({
      next: (recipes) => {
        this.recipes.set(recipes ?? []);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }

  trackById(_: number, recipe: Recipe): string {
    return recipe.id || recipe.recipeId || recipe.title;
  }
}
