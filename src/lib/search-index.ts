import { withBasePath } from './paths';

export type SearchItem = {
  type: 'slot' | 'frontend-slot' | 'filter' | 'event';
  id: string;
  name: string;
  category?: string;
  description?: string;
  filterType?: string;
  url: string;
};

export function buildSearchIndex(
  basePath: string,
  pluginData: { pluginSlots: any[] },
  filtersData: { filters: any[] },
  eventsData: { events: any[] },
  frontendSlotsData?: { frontendSlots: any[] },
): SearchItem[] {
  return [
    ...pluginData.pluginSlots.map((slot: any) => ({
      type: 'slot' as const,
      id: slot.id,
      name: slot.id,
      category: `${slot.mfeName} MFE`,
      description: slot.description,
      url: `${withBasePath(basePath, `/mfes/${slot.mfeId}`)}#${slot.id}`,
    })),
    ...(frontendSlotsData?.frontendSlots ?? []).map((slot: any) => ({
      type: 'frontend-slot' as const,
      id: slot.id,
      name: slot.id,
      category: `${slot.appName} (Frontend Slots)`,
      description: slot.description,
      filterType: slot.slotId,
      url: withBasePath(basePath, `/frontend-slots/${slot.appId}/${slot.id}`),
    })),
    ...filtersData.filters.map((filter: any) => ({
      type: 'filter' as const,
      id: filter.id,
      name: filter.name,
      description: filter.description,
      category: filter.category,
      filterType: filter.filterType,
      url: withBasePath(basePath, `/filters/${filter.id}`),
    })),
    ...eventsData.events.map((event: any) => ({
      type: 'event' as const,
      id: event.id,
      name: event.eventName,
      description: event.description,
      category: event.namespace,
      url: withBasePath(basePath, `/events/${event.id}`),
    })),
  ];
}
