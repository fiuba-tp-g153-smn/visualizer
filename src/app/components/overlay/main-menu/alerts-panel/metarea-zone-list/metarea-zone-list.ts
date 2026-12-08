import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import type { Geometry } from 'geojson';
import { DetailItemComponent } from '../../../../shared/detail-item/detail-item';
import { DetailChipComponent } from '../../../../shared/detail-chip/detail-chip';
import { MapInfoService } from '../../../../../services/layers/map-info.service';
import { ALERTS_TEXTS } from '../../../../../texts';

/**
 * Minimal zone shape: drafts carry the covered part of each zone (a
 * `MetareaZone` fits as is); emitted alerts only their codes, so the
 * intersection is optional.
 */
export interface MetareaZoneListItem {
  readonly code: string;
  readonly label: string;
  readonly intersection?: Geometry;
}

/**
 * METAREA VI zones detail row with an inline expandable list. Zones keep the
 * order they come in (the bulletin's); a click centres the map on the zone's
 * intersection when there is one.
 */
@Component({
  selector: 'app-metarea-zone-list',
  standalone: true,
  imports: [MatIconModule, MatTooltipModule, DetailItemComponent, DetailChipComponent],
  templateUrl: './metarea-zone-list.html',
  styleUrl: './metarea-zone-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MetareaZoneListComponent {
  protected readonly details = ALERTS_TEXTS.details;
  private readonly mapInfoService = inject(MapInfoService);

  readonly zones = input.required<ReadonlyArray<MetareaZoneListItem>>();

  readonly expanded = signal<boolean>(false);

  toggle(): void {
    this.expanded.update((expanded) => !expanded);
  }

  onClick(zone: MetareaZoneListItem): void {
    if (zone.intersection) {
      this.mapInfoService.flyToGeometry(zone.intersection);
    }
  }
}
