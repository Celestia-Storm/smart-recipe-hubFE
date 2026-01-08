import { Injectable } from '@angular/core';
import { BehaviorSubject, distinctUntilChanged, map } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class LoadingService {
  private pending = new BehaviorSubject(0);

  readonly isLoading$ = this.pending.pipe(
    map((count) => count > 0),
    distinctUntilChanged()
  );

  show(): void {
    this.pending.next(this.pending.value + 1);
  }

  hide(): void {
    this.pending.next(Math.max(0, this.pending.value - 1));
  }
}
