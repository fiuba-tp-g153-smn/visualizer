import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import type { Geometry } from 'geojson';

import { MetareaZoneListComponent, MetareaZoneListItem } from './metarea-zone-list';
import { MapInfoService } from '../../../../../services/layers/map-info.service';

const SQUARE: Geometry = {
  type: 'Polygon',
  coordinates: [
    [
      [-50, -40],
      [-49, -40],
      [-49, -41],
      [-50, -40],
    ],
  ],
};

describe('MetareaZoneListComponent', () => {
  let fixture: ComponentFixture<MetareaZoneListComponent>;
  const flyToGeometry = vi.fn();

  const el = (): HTMLElement => fixture.nativeElement;
  const items = (): string[] =>
    [...el().querySelectorAll('[data-testid="alerts-metarea-zone"]')].map(
      (e) => e.textContent?.trim() ?? '',
    );

  function render(zones: ReadonlyArray<MetareaZoneListItem>): void {
    fixture.componentRef.setInput('zones', zones);
    fixture.detectChanges();
  }

  function expand(): void {
    el().querySelector<HTMLElement>('[data-testid="alerts-metarea-zones-toggle"] button')!.click();
    fixture.detectChanges();
  }

  beforeEach(() => {
    flyToGeometry.mockReset();
    TestBed.configureTestingModule({
      imports: [MetareaZoneListComponent],
      providers: [{ provide: MapInfoService, useValue: { flyToGeometry } }],
    });
    fixture = TestBed.createComponent(MetareaZoneListComponent);
  });

  it('lists the zone labels, not their codes, in the order they come in', () => {
    render([
      { code: 'RIO_DE_LA_PLATA', label: 'RÍO DE LA PLATA' },
      { code: 'A', label: 'A (MAR DEL PLATA)' },
      { code: 'NORTE', label: 'NORTE' },
      { code: 'CENTRO_OESTE', label: 'CENTRO OESTE' },
    ]);

    expect(el().textContent).toContain('4');
    expand();

    expect(items()).toEqual(['RÍO DE LA PLATA', 'A (MAR DEL PLATA)', 'NORTE', 'CENTRO OESTE']);
    expect(el().textContent).not.toContain('RIO_DE_LA_PLATA');
    expect(el().textContent).not.toContain('CENTRO_OESTE');
  });

  it('says so when the polygon covers no zone', () => {
    render([]);

    expect(
      el().querySelector('[data-testid="alerts-metarea-zones-none"]')?.textContent?.trim(),
    ).toBe('Ninguna');
    expect(el().querySelector('[data-testid="alerts-metarea-zones-toggle"]')).toBeNull();
  });

  it('centres the map on the covered part of a zone when clicked', () => {
    render([
      { code: 'A', label: 'A (MAR DEL PLATA)', intersection: SQUARE },
      { code: 'NORTE', label: 'NORTE' },
    ]);
    expand();
    const [withGeometry, withoutGeometry] = el().querySelectorAll<HTMLElement>(
      '[data-testid="alerts-metarea-zone"]',
    );

    withoutGeometry.click();
    expect(flyToGeometry).not.toHaveBeenCalled();

    withGeometry.click();
    expect(flyToGeometry).toHaveBeenCalledWith(SQUARE);
  });
});
