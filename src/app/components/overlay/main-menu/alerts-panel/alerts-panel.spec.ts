import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { AlertsPanelComponent } from './alerts-panel';
import { EmittedAlertsComponent } from './emitted-alerts/emitted-alerts';
import { PolygonService } from '../../../../services/polygons/polygon.service';
import { LatLng } from '../../../../models/geo';

const COORDINATES: Array<LatLng> = [
  [-34.6, -58.5],
  [-34.7, -58.4],
  [-34.8, -58.6],
];

describe('AlertsPanelComponent coverage scope', () => {
  let fixture: ComponentFixture<AlertsPanelComponent>;
  let httpMock: HttpTestingController;
  let polygons: PolygonService;

  const selector = (): HTMLElement | null =>
    fixture.nativeElement.querySelector('[data-testid="alerts-draft-scope"]');

  function render(limits: Record<string, unknown>): void {
    polygons = TestBed.inject(PolygonService);
    httpMock = TestBed.inject(HttpTestingController);
    httpMock.expectOne((req) => req.url.endsWith('/alerts/limits')).flush(limits);
    polygons.createPolygon({ name: 'Borrador', coordinates: COORDINATES });
    fixture = TestBed.createComponent(AlertsPanelComponent);
    fixture.detectChanges();
  }

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [AlertsPanelComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    // The emitted-alerts tab polls alerts-service on its own; out of scope here.
    TestBed.overrideComponent(AlertsPanelComponent, {
      remove: { imports: [EmittedAlertsComponent] },
      add: { schemas: [CUSTOM_ELEMENTS_SCHEMA] },
    });
  });

  afterEach(() => localStorage.clear());

  it.each([
    ['METAREA VI is off', { max_vertex_count: 100, metarea_enabled: false }],
    ['the backend predates METAREA VI', { max_vertex_count: 100 }],
  ])('does not show the scope selector when %s', (_, limits) => {
    render(limits);

    expect(selector()).toBeNull();
  });

  it('shows the scope selector on drafts when METAREA VI is on', () => {
    render({ max_vertex_count: 100, metarea_enabled: true });

    expect(selector()).not.toBeNull();
  });

  it("names the cut after the draft's scope", () => {
    render({ max_vertex_count: 100, metarea_enabled: true });
    const id = polygons.allPolygons()[0].id;

    polygons.setScope(id, 'sea');
    fixture.detectChanges();

    expect(fixture.componentInstance.cutTooltip(polygons.getPolygonById(id)!)).toBe(
      'Recortar con el mar de la Metarea VI',
    );
  });
});
