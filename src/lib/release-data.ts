import mainPluginData from '../data/plugin-slots.json';
import mainFrontendSlotsData from '../data/frontend-slots.json';
import mainFiltersData from '../data/filters.json';
import mainEventsData from '../data/events.json';

import ulmoPluginData from '../../data/releases/ulmo/plugin-slots.json';
import ulmoFiltersData from '../../data/releases/ulmo/filters.json';
import ulmoEventsData from '../../data/releases/ulmo/events.json';

import verawoodPluginData from '../../data/releases/verawood/plugin-slots.json';
import verawoodFiltersData from '../../data/releases/verawood/filters.json';
import verawoodEventsData from '../../data/releases/verawood/events.json';

import teakPluginData from '../../data/releases/teak/plugin-slots.json';
import teakFiltersData from '../../data/releases/teak/filters.json';
import teakEventsData from '../../data/releases/teak/events.json';

import sumacPluginData from '../../data/releases/sumac/plugin-slots.json';
import sumacFiltersData from '../../data/releases/sumac/filters.json';
import sumacEventsData from '../../data/releases/sumac/events.json';

import { getReleaseOption, releaseOptions, type ReleaseOption } from './release-config';

export type FrontendSlotsData = typeof mainFrontendSlotsData;

const emptyFrontendSlotsData: FrontendSlotsData = {
  lastUpdated: '',
  apps: [],
  frontendSlots: [],
};

export type ReleaseData = {
  release: ReleaseOption;
  pluginData: typeof mainPluginData;
  frontendSlotsData: FrontendSlotsData;
  filtersData: typeof mainFiltersData;
  eventsData: typeof mainEventsData;
};

export type ReleaseGrowthData = {
  slug: ReleaseOption['slug'];
  label: string;
  slotCount: number;
  frontendSlotCount: number;
  filterCount: number;
  eventCount: number;
};

const dataByRelease = {
  main: {
    pluginData: mainPluginData,
    frontendSlotsData: mainFrontendSlotsData,
    filtersData: mainFiltersData,
    eventsData: mainEventsData,
  },
  ulmo: {
    pluginData: ulmoPluginData,
    frontendSlotsData: emptyFrontendSlotsData,
    filtersData: ulmoFiltersData,
    eventsData: ulmoEventsData,
  },
  verawood: {
    pluginData: verawoodPluginData,
    frontendSlotsData: emptyFrontendSlotsData,
    filtersData: verawoodFiltersData,
    eventsData: verawoodEventsData,
  },
  teak: {
    pluginData: teakPluginData,
    frontendSlotsData: emptyFrontendSlotsData,
    filtersData: teakFiltersData,
    eventsData: teakEventsData,
  },
  sumac: {
    pluginData: sumacPluginData,
    frontendSlotsData: emptyFrontendSlotsData,
    filtersData: sumacFiltersData,
    eventsData: sumacEventsData,
  },
} satisfies Record<string, Omit<ReleaseData, 'release'>>;

export const getReleaseData = (slug?: string): ReleaseData => {
  const release = getReleaseOption(slug);
  const data = dataByRelease[release.slug] ?? dataByRelease.main;
  return {
    release,
    ...data,
  };
};

export const getReleaseGrowthData = (): ReleaseGrowthData[] =>
  [...releaseOptions]
    .reverse()
    .map((option) => {
      const data = dataByRelease[option.slug];
      return {
        slug: option.slug,
        label: option.label,
        slotCount: data.pluginData.pluginSlots.length,
        frontendSlotCount: data.frontendSlotsData.frontendSlots.length,
        filterCount: data.filtersData.filters.length,
        eventCount: data.eventsData.events.length,
      };
    });
