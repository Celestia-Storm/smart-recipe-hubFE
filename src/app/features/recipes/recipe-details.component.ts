import { Component, DestroyRef, OnInit, ViewChild, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RecipesService } from '../../core/services/recipes.service';
import { ToastService } from '../../core/services/toast.service';
import { Recipe } from '../../core/models/recipe';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { MediaGalleryComponent } from '../media/media-gallery.component';
import { MediaUploadComponent } from '../media/media-upload.component';

@Component({
  selector: 'app-recipe-details',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    DatePipe,
    ConfirmDialogComponent,
    MediaGalleryComponent,
    MediaUploadComponent
  ],
  templateUrl: './recipe-details.component.html',
  styleUrl: './recipe-details.component.scss'
})
export class RecipeDetailsComponent implements OnInit {
  @ViewChild(MediaGalleryComponent) gallery?: MediaGalleryComponent;
  readonly recipe = signal<Recipe | null>(null);
  readonly isLoading = signal(true);
  readonly showDelete = signal(false);

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private recipesService: RecipesService,
    private toastService: ToastService,
    private destroyRef: DestroyRef
  ) {}

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const id = params.get('id');
      if (id) {
        this.loadRecipe(id);
      }
    });
  }

  loadRecipe(id: string): void {
    this.isLoading.set(true);
    this.recipesService.get(id).subscribe({
      next: (recipe) => {
        this.recipe.set(recipe);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }

  openDelete(): void {
    this.showDelete.set(true);
  }

  closeDelete(): void {
    this.showDelete.set(false);
  }

  confirmDelete(): void {
    const id = this.recipe()?.id || this.recipe()?.recipeId;
    if (!id) {
      return;
    }

    this.showDelete.set(false);
    this.recipesService.delete(id).subscribe({
      next: () => {
        this.toastService.success('Recipe deleted.');
        this.router.navigate(['/recipes']);
      }
    });
  }

  refreshAll(id: string | null | undefined): void {
    if (!id) {
      return;
    }

    this.loadRecipe(id);
    this.gallery?.fetchMedia();
  }

  handleUpload(): void {
    this.gallery?.fetchMedia();
  }
}
