import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatTooltipModule } from '@angular/material/tooltip';
import { DetailItemComponent } from '../../../../shared/detail-item/detail-item';
import { COVERAGE_SCOPE, CoverageScope } from '../../../../../constants';
import { ALERTS_TEXTS } from '../../../../../texts';

interface ScopeOption {
  readonly value: CoverageScope;
  readonly label: string;
}

const TEXTS = ALERTS_TEXTS.scope;

const OPTIONS: ReadonlyArray<ScopeOption> = [
  COVERAGE_SCOPE.LAND,
  COVERAGE_SCOPE.SEA,
  COVERAGE_SCOPE.LAND_SEA,
].map((value) => ({ value, label: TEXTS.options[value] }));

/**
 * Draft detail row to choose what the draft is cut against and what its alert
 * lists: land, METAREA VI sea, or both. Presentational: the parent decides
 * whether it is shown and applies the change.
 */
@Component({
  selector: 'app-coverage-scope-selector',
  standalone: true,
  imports: [MatButtonToggleModule, MatTooltipModule, DetailItemComponent],
  templateUrl: './coverage-scope-selector.html',
  styleUrl: './coverage-scope-selector.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CoverageScopeSelectorComponent {
  readonly scope = input.required<CoverageScope>();
  /** A cut is applied: it was made against this scope, so it stays until undone. */
  readonly locked = input<boolean>(false);
  /** The draft is busy (cutting or emitting). */
  readonly disabled = input<boolean>(false);
  readonly scopeChange = output<CoverageScope>();

  protected readonly t = TEXTS;
  protected readonly options = OPTIONS;
  protected readonly tooltip = computed(() => (this.locked() ? TEXTS.lockedByCut : TEXTS.hint));

  onChange(value: CoverageScope): void {
    if (value !== this.scope()) this.scopeChange.emit(value);
  }
}
