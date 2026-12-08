import { describe, it, expect, beforeEach } from 'vitest';
import { Type, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';

import { ActiveAlertsComponent } from './active-alerts/active-alerts';
import { PendingAlertsComponent } from './pending-alerts/pending-alerts';
import { ActiveAlertsService } from '../../../../services/active-alerts/active-alerts.service';
import { PendingAlertsService } from '../../../../services/active-alerts/pending-alerts.service';
import { MapInfoService } from '../../../../services/layers/map-info.service';
import {
  ActiveAlert,
  ActiveAlertDepartment,
  AlertMetareaZone,
  PendingAlert,
} from '../../../../models/geo';

const COORDINATES: ActiveAlert['coordinates'] = [
  [-38, -56],
  [-38.5, -55],
  [-39, -56],
];
const SEA_ZONES: ReadonlyArray<AlertMetareaZone> = [
  { code: 'A', label: 'A (MAR DEL PLATA)' },
  { code: 'NORTE', label: 'NORTE' },
];
const LAND_DEPARTMENTS: ReadonlyArray<ActiveAlertDepartment> = [
  { name: 'General Pueyrredón', province: 'BUENOS AIRES' },
];

function activeAlert(
  departments: ReadonlyArray<ActiveAlertDepartment>,
  metareaZones: ReadonlyArray<AlertMetareaZone>,
): ActiveAlert {
  const now = Date.now();
  return {
    alertId: 1,
    phenomenon: 'VIENTO',
    departments,
    metareaZones,
    coordinates: COORDINATES,
    startDatetime: new Date(now),
    endDatetime: new Date(now + 3_600_000),
  };
}

function pendingAlert(
  departments: ReadonlyArray<ActiveAlertDepartment>,
  metareaZones: ReadonlyArray<AlertMetareaZone>,
): PendingAlert {
  return {
    alertId: 1,
    phenomenon: 'VIENTO',
    departments,
    metareaZones,
    coordinates: COORDINATES,
    gifGralUrl: '/gral.gif',
    gifAreaUrl: '/zoom.gif',
  };
}

/** The list services, reduced to what the list components read. */
function serviceStub<T>(listKey: string, alerts: ReadonlyArray<T>): Record<string, unknown> {
  return {
    [listKey]: signal(alerts),
    hiddenIds: signal<ReadonlySet<number>>(new Set()),
    shownDepartments: signal([]),
    shownDepartmentsAlert: signal(null),
  };
}

interface Case {
  readonly name: string;
  readonly component: Type<unknown>;
  readonly provide: (
    departments: ReadonlyArray<ActiveAlertDepartment>,
    zones: ReadonlyArray<AlertMetareaZone>,
  ) => { provide: unknown; useValue: unknown };
}

const CASES: ReadonlyArray<Case> = [
  {
    name: 'active',
    component: ActiveAlertsComponent,
    provide: (d, z) => ({
      provide: ActiveAlertsService,
      useValue: serviceStub('activeAlerts', [activeAlert(d, z)]),
    }),
  },
  {
    name: 'pending',
    component: PendingAlertsComponent,
    provide: (d, z) => ({
      provide: PendingAlertsService,
      useValue: serviceStub('pendingAlerts', [pendingAlert(d, z)]),
    }),
  },
];

describe.each(CASES)('$name alerts list: METAREA VI zones', ({ component, provide }) => {
  let fixture: ComponentFixture<unknown>;

  const el = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const has = (testId: string): boolean => el().querySelector(`[data-testid="${testId}"]`) !== null;

  function render(
    departments: ReadonlyArray<ActiveAlertDepartment>,
    zones: ReadonlyArray<AlertMetareaZone>,
  ): void {
    TestBed.configureTestingModule({
      imports: [component],
      providers: [
        provide(departments, zones),
        { provide: MapInfoService, useValue: { flyToGeometry: () => undefined } },
        { provide: MatDialog, useValue: { open: () => undefined } },
      ],
    });
    fixture = TestBed.createComponent(component);
    fixture.detectChanges();
  }

  beforeEach(() => TestBed.resetTestingModule());

  it('shows a sea-only alert with no departments and its zones', () => {
    render([], SEA_ZONES);

    expect(el().textContent).toContain('Sin departamentos');
    expect(has('alerts-departments-toggle')).toBe(false);
    expect(has('alerts-metarea-zones-toggle')).toBe(true);

    el().querySelector<HTMLElement>('[data-testid="alerts-metarea-zones-toggle"] button')!.click();
    fixture.detectChanges();
    const zones = [...el().querySelectorAll('[data-testid="alerts-metarea-zone"]')].map((z) =>
      z.textContent?.trim(),
    );
    expect(zones).toEqual(['A (MAR DEL PLATA)', 'NORTE']);
  });

  it('shows a land alert as before, without a zones row', () => {
    render(LAND_DEPARTMENTS, []);

    expect(has('alerts-departments-toggle')).toBe(true);
    expect(el().textContent).not.toContain('Zonas Metarea VI');
  });
});
