import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RecipesService } from '../../core/services/recipes.service';
import { ToastService } from '../../core/services/toast.service';
import { TagInputComponent } from '../../shared/components/tag-input/tag-input.component';
import { Recipe } from '../../core/models/recipe';

@Component({
  selector: 'app-recipe-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, TagInputComponent],
  templateUrl: './recipe-form.component.html',
  styleUrl: './recipe-form.component.scss'
})
export class RecipeFormComponent implements OnInit {
  readonly isEditMode = signal(false);
  readonly isLoading = signal(false);
  readonly recipeId = signal<string | null>(null);

  private fb = inject(FormBuilder);
  private destroyRef = inject(DestroyRef);

  form = this.fb.group({
    title: ['', [Validators.required]],
    description: [''],
    tags: [[] as string[]]
  });

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private recipesService: RecipesService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const id = params.get('id');
      if (id) {
        this.isEditMode.set(true);
        this.recipeId.set(id);
        this.loadRecipe(id);
      } else {
        this.isEditMode.set(false);
        this.recipeId.set(null);
        this.form.reset({ title: '', description: '', tags: [] });
        this.isLoading.set(false);
      }
    });
  }

  loadRecipe(id: string): void {
    this.isLoading.set(true);
    this.recipesService.get(id).subscribe({
      next: (recipe: Recipe) => {
        this.form.patchValue({
          title: recipe.title,
          description: recipe.description ?? '',
          tags: recipe.tags ?? []
        });
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    const payload = {
      title: this.form.value.title ?? '',
      description: this.form.value.description ?? '',
      tags: this.form.value.tags ?? []
    };

    if (this.isEditMode() && this.recipeId()) {
      this.recipesService.update(this.recipeId()!, payload).subscribe({
        next: () => {
          this.isLoading.set(false);
          this.toastService.success('Recipe updated.');
          this.router.navigate(['/recipes', this.recipeId()]);
        },
        error: () => this.isLoading.set(false)
      });
    } else {
      this.recipesService.create(payload).subscribe({
        next: (recipe) => {
          this.isLoading.set(false);
          const id = recipe.id || recipe.recipeId;
          this.toastService.success('Recipe created.');
          if (id) {
            this.router.navigate(['/recipes', id]);
          } else {
            this.router.navigate(['/recipes']);
          }
        },
        error: () => this.isLoading.set(false)
      });
    }
  }
}
