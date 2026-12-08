import { describe, it, expect, beforeEach } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CoverageScopeSelectorComponent } from './coverage-scope-selector';
import { CoverageScope } from '../../../../../constants';

describe('CoverageScopeSelectorComponent', () => {
  let fixture: ComponentFixture<CoverageScopeSelectorComponent>;
  let emitted: CoverageScope[];

  const option = (scope: CoverageScope): HTMLButtonElement =>
    fixture.nativeElement.querySelector(`[data-testid="alerts-draft-scope-${scope}"] button`);

  function render(inputs: { scope: CoverageScope; locked?: boolean; disabled?: boolean }): void {
    fixture.componentRef.setInput('scope', inputs.scope);
    fixture.componentRef.setInput('locked', inputs.locked ?? false);
    fixture.componentRef.setInput('disabled', inputs.disabled ?? false);
    fixture.detectChanges();
  }

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [CoverageScopeSelectorComponent] });
    fixture = TestBed.createComponent(CoverageScopeSelectorComponent);
    emitted = [];
    fixture.componentInstance.scopeChange.subscribe((scope) => emitted.push(scope));
  });

  it('offers land, sea and both, with the current scope selected', () => {
    render({ scope: 'sea' });

    expect(
      (['land', 'sea', 'land_sea'] as const).map((s) => option(s).textContent?.trim()),
    ).toEqual(['Tierra', 'Mar', 'Tierra y mar']);
    expect(option('sea').getAttribute('aria-checked')).toBe('true');
    expect(option('land').getAttribute('aria-checked')).toBe('false');
  });

  it('emits the chosen scope', () => {
    render({ scope: 'land' });

    option('land_sea').click();

    expect(emitted).toEqual(['land_sea']);
  });

  it.each([
    ['a cut is applied', { locked: true }],
    ['the draft is busy', { disabled: true }],
  ])('cannot be changed while %s', (_, state) => {
    render({ scope: 'land', ...state });

    expect(option('sea').disabled).toBe(true);
    option('sea').click();
    expect(emitted).toEqual([]);
  });
});
