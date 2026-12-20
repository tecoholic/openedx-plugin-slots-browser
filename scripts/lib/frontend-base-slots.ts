import { octokit, getTextFile } from './github.js';
import { extractDescription } from '../collect-plugins.js';
import type { FrontendSlot, FrontendSlotApp } from '../collect-frontend-slots.js';

export interface RenderedBaseSlot {
  slotId: string;
  filePath: string;
  line: number;
  layout?: string;
}

export interface DefaultBaseWidget {
  slotId: string;
  widgetId: string;
  op: string;
  target?: string;
  condition?: string;
  filePath: string;
}

interface BaseSlotDoc {
  area: 'Layout' | 'Header' | 'Footer';
  summary: string;
  details?: string;
}

const BASE_SLOT_DESCRIPTIONS: Record<string, BaseSlotDoc> = {
  'org.openedx.frontend.slot.layout.main.v1': {
    area: 'Layout',
    summary: 'Top-level page layout slot rendered inside SiteProvider.',
    details: 'Uses DefaultLayout by default to compose the header, masquerade bar, course navigation bar, main content, and footer.',
  },
  'org.openedx.frontend.slot.content.main.v1': {
    area: 'Layout',
    summary: 'Main page content region rendered inside the shell #main-content container.',
    details: 'Uses DefaultMain (React Router Outlet) as its default layout.',
  },
  'org.openedx.frontend.slot.header.main.v1': {
    area: 'Layout',
    summary: 'Top-level header region in DefaultLayout.',
    details: 'Renders the Header widget by default when the active route is not marked chromeless via providesChromelessRolesId.',
  },
  'org.openedx.frontend.slot.header.masqueradeBar.v1': {
    area: 'Layout',
    summary: 'Staff masquerade banner region rendered beneath the main header.',
    details: 'Shown on course-bar masquerade routes for authenticated users.',
  },
  'org.openedx.frontend.slot.header.courseNavigationBar.v1': {
    area: 'Layout',
    summary: 'Course tabs navigation bar rendered beneath the header on course routes.',
    details: 'Renders CourseTabsNavigation by default when the active route matches a course-bar route.',
  },
  'org.openedx.frontend.slot.footer.main.v1': {
    area: 'Layout',
    summary: 'Top-level footer region in DefaultLayout.',
    details: 'Renders the Footer widget by default when the active route is not marked chromeless via providesChromelessRolesId.',
  },
  'org.openedx.frontend.slot.header.desktop.v1': {
    area: 'Header',
    summary: 'Top-level desktop header replacement seam rendered inside <header><nav>.',
    details: 'Registered with DesktopLayout by default so operators can replace the entire desktop header via a single widget or layout operation.',
  },
  'org.openedx.frontend.slot.header.mobile.v1': {
    area: 'Header',
    summary: 'Top-level mobile header replacement seam rendered inside <header><nav>.',
    details: 'Registered with MobileLayout by default so operators can replace the entire mobile header cleanly.',
  },
  'org.openedx.frontend.slot.header.desktopLeft.v1': {
    area: 'Header',
    summary: 'Left side of the desktop header bar.',
    details: 'Defaults to the site Logo followed by PrimaryNavLinks.',
  },
  'org.openedx.frontend.slot.header.desktopRight.v1': {
    area: 'Header',
    summary: 'Right side of the desktop header bar.',
    details: 'Defaults to SecondaryNavLinks, AuthenticatedMenu (when authenticated), AnonymousMenu (when unauthenticated), and LanguageMenu.',
  },
  'org.openedx.frontend.slot.header.primaryLinks.v1': {
    area: 'Header',
    summary: 'Primary navigation links rendered inside PrimaryNavLinks on the left side of the desktop header.',
  },
  'org.openedx.frontend.slot.header.secondaryLinks.v1': {
    area: 'Header',
    summary: 'Secondary navigation links rendered inside SecondaryNavLinks on the right side of the desktop header.',
    details: 'Commonly targeted by utility links such as the Help button via helpButtonSlotOperation.',
  },
  'org.openedx.frontend.slot.header.authenticatedMenu.v1': {
    area: 'Header',
    summary: 'Menu items inside the authenticated user avatar dropdown menu.',
    details: 'Defaults to Profile, Account, and Sign Out links.',
  },
  'org.openedx.frontend.slot.header.anonymousMenu.v1': {
    area: 'Header',
    summary: 'Actions shown in the header for unauthenticated visitors.',
    details: 'Defaults to Register and Sign In buttons.',
  },
  'org.openedx.frontend.slot.header.mobileLeft.v1': {
    area: 'Header',
    summary: 'Left section of the mobile header bar, next to the mobile menu toggle button.',
  },
  'org.openedx.frontend.slot.header.mobileCenter.v1': {
    area: 'Header',
    summary: 'Center section of the mobile header bar.',
    details: 'Defaults to the site Logo.',
  },
  'org.openedx.frontend.slot.header.mobileRight.v1': {
    area: 'Header',
    summary: 'Right section of the mobile header bar.',
    details: 'Defaults to AuthenticatedMenu (when authenticated), AnonymousMenu (when unauthenticated), and LanguageMenu on sm+ viewports.',
  },
  'org.openedx.frontend.slot.header.mobileMenuLinks.v1': {
    area: 'Header',
    summary: 'Collapsible vertical navigation menu links shown when the mobile header menu is opened.',
    details: 'Defaults to prepending LanguageMenuCollapsible on extra-small screens.',
  },
  'org.openedx.frontend.slot.header.courseNavigationBar.extraContent.v1': {
    area: 'Header',
    summary: 'Extra content slot positioned alongside the course tabs inside CourseTabsNavigation.',
  },
  'org.openedx.frontend.slot.footer.desktop.v1': {
    area: 'Footer',
    summary: 'Top-level footer replacement seam rendered by Footer.',
    details: 'Registered with DesktopFooterLayout by default (ADR 0016) so operators can replace the entire footer via a single widget or layout operation.',
  },
  'org.openedx.frontend.slot.footer.desktopTop.v1': {
    area: 'Footer',
    summary: 'Top band of DesktopFooterLayout, rendered using the RevealLinks collapsible layout.',
  },
  'org.openedx.frontend.slot.footer.desktopLeftLinks.v1': {
    area: 'Footer',
    summary: 'Left column of DesktopFooterLayout using the LeftLinks layout.',
    details: 'Defaults to the site Logo.',
  },
  'org.openedx.frontend.slot.footer.desktopCenterLinks.v1': {
    area: 'Footer',
    summary: 'Center link-columns container in DesktopFooterLayout using the CenterLinks layout.',
    details: 'Defaults to four LabeledLinkColumn sub-slots (desktopCenterLink1 through desktopCenterLink4).',
  },
  'org.openedx.frontend.slot.footer.desktopCenterLink1.v1': {
    area: 'Footer',
    summary: 'First link column inside the footer center links region, using the LabeledLinkColumn layout.',
  },
  'org.openedx.frontend.slot.footer.desktopCenterLink2.v1': {
    area: 'Footer',
    summary: 'Second link column inside the footer center links region, using the LabeledLinkColumn layout.',
  },
  'org.openedx.frontend.slot.footer.desktopCenterLink3.v1': {
    area: 'Footer',
    summary: 'Third link column inside the footer center links region, using the LabeledLinkColumn layout.',
  },
  'org.openedx.frontend.slot.footer.desktopCenterLink4.v1': {
    area: 'Footer',
    summary: 'Fourth link column inside the footer center links region, using the LabeledLinkColumn layout.',
  },
  'org.openedx.frontend.slot.footer.desktopLegalNotices.v1': {
    area: 'Footer',
    summary: 'Legal notices area beneath the footer center links using the LegalNotices layout.',
    details: 'Defaults to CopyrightNotice.',
  },
  'org.openedx.frontend.slot.footer.desktopRightLinks.v1': {
    area: 'Footer',
    summary: 'Right column of DesktopFooterLayout above the PoweredBy badge using the RightLinks layout.',
    details: 'Defaults to LanguageMenu.',
  },
};

function capitalize(segment: string): string {
  return segment ? segment.charAt(0).toUpperCase() + segment.slice(1) : '';
}

function toHumanTitle(displayName: string): string {
  return displayName
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Za-z])(\d+)/g, '$1 $2');
}

export function slotIdToDisplayName(slotId: string): string {
  const core = slotId
    .replace(/^org\.openedx\.frontend\.slot\./, '')
    .replace(/\.v\d+$/, '');
  const base = core.split('.').map(capitalize).join('');
  return base.endsWith('Slot') ? base : `${base}Slot`;
}

export function extractRenderedSlotsFromSource(content: string, filePath: string): RenderedBaseSlot[] {
  const results: RenderedBaseSlot[] = [];
  const tagRegex = /<Slot\b([^<>]*?)>/g;
  let match: RegExpExecArray | null;

  while ((match = tagRegex.exec(content)) !== null) {
    const attrs = match[1];
    const idMatch = attrs.match(/\bid\s*=\s*['"](org\.openedx\.frontend\.slot\.[^'"]+)['"]/);
    if (!idMatch) {
      continue;
    }

    const line = content.slice(0, match.index).split('\n').length;
    const layoutMatch = attrs.match(/\blayout\s*=\s*\{([A-Za-z_]\w*)\}/);

    results.push({
      slotId: idMatch[1],
      filePath,
      line,
      ...(layoutMatch ? { layout: layoutMatch[1] } : {}),
    });
  }

  return results;
}

function findEnclosingObjectBounds(content: string, anchorIndex: number): { start: number; end: number } | null {
  let depth = 0;
  let start = -1;

  for (let i = anchorIndex; i >= 0; i--) {
    const ch = content[i];
    if (ch === '}') {
      depth++;
    } else if (ch === '{') {
      if (depth === 0) {
        start = i;
        break;
      }
      depth--;
    }
  }

  if (start === -1) return null;

  depth = 0;
  for (let i = start; i < content.length; i++) {
    const ch = content[i];
    if (ch === '{') {
      depth++;
    } else if (ch === '}') {
      depth--;
      if (depth === 0) {
        return { start, end: i + 1 };
      }
    }
  }

  return null;
}

function extractConditionSummary(block: string): string | undefined {
  const condMatch = /\bcondition\s*:\s*\{/.exec(block);
  if (!condMatch) return undefined;

  const openBrace = block.indexOf('{', condMatch.index);
  let depth = 0;
  let closeBrace = -1;

  for (let i = openBrace; i < block.length; i++) {
    if (block[i] === '{') depth++;
    else if (block[i] === '}') {
      depth--;
      if (depth === 0) {
        closeBrace = i;
        break;
      }
    }
  }

  if (closeBrace === -1) return undefined;
  const inner = block
    .slice(openBrace + 1, closeBrace)
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/,\s*$/, '');
  return inner || undefined;
}

export function extractDefaultWidgetsFromSource(content: string, filePath: string): DefaultBaseWidget[] {
  const widgets: DefaultBaseWidget[] = [];
  const slotIdRegex = /\bslotId\s*:\s*['"](org\.openedx\.frontend\.slot\.[^'"]+)['"]/g;
  let match: RegExpExecArray | null;

  while ((match = slotIdRegex.exec(content)) !== null) {
    const bounds = findEnclosingObjectBounds(content, match.index);
    if (!bounds) continue;

    const block = content.slice(bounds.start, bounds.end);
    const idMatch = block.match(/\bid\s*:\s*['"]([^'"]+)['"]/);
    if (!idMatch) continue;

    const opMatch = block.match(/\bop\s*:\s*WidgetOperationTypes\.(\w+)/);
    const componentMatch = block.match(/\bcomponent\s*:\s*([A-Za-z_]\w*)/);
    const elementMatch = block.match(/\belement\s*:\s*(?:\(\s*)?<([A-Za-z_][\w.]*)/);
    const target = componentMatch?.[1] ?? (elementMatch ? `<${elementMatch[1]} />` : undefined);
    const condition = extractConditionSummary(block);

    widgets.push({
      slotId: match[1],
      widgetId: idMatch[1],
      op: opMatch?.[1] ?? 'APPEND',
      ...(target ? { target } : {}),
      ...(condition ? { condition } : {}),
      filePath,
    });
  }

  return widgets;
}

export function buildBaseSlotReadme(opts: {
  displayName: string;
  slot: RenderedBaseSlot;
  defaultWidgets: DefaultBaseWidget[];
  sourceUrl: string;
}): string {
  const { displayName, slot, defaultWidgets, sourceUrl } = opts;
  const doc = BASE_SLOT_DESCRIPTIONS[slot.slotId];
  const area = doc?.area ?? (slot.slotId.includes('.footer.') ? 'Footer' : slot.slotId.includes('.header.') ? 'Header' : 'Layout');
  const summary =
    doc?.summary ??
    `Native ${area.toLowerCase()} slot rendered by @openedx/frontend-base in ${slot.filePath}.`;

  const lines: string[] = [
    `# ${toHumanTitle(displayName)}`,
    '',
    `### Slot ID: \`${slot.slotId}\``,
    '',
    '## Description',
    '',
    summary,
  ];

  if (doc?.details) {
    lines.push('', doc.details);
  }

  if (slot.layout) {
    lines.push('', `**Default Layout:** \`${slot.layout}\``);
  }

  lines.push(
    '',
    `**Area:** ${area} (\`@openedx/frontend-base\`)`,
    '',
    `**Source:** [\`${slot.filePath}#L${slot.line}\`](${sourceUrl})`,
    '',
    '## Default Widgets',
    ''
  );

  if (defaultWidgets.length === 0) {
    lines.push('None (empty by default).');
  } else {
    for (const widget of defaultWidgets) {
      const details: string[] = [`op: \`${widget.op}\``];
      if (widget.target) details.push(`renders: \`${widget.target}\``);
      if (widget.condition) details.push(`condition: \`${widget.condition}\``);
      lines.push(`- \`${widget.widgetId}\` (${details.join(', ')})`);
    }
  }

  lines.push(
    '',
    '## Examples',
    '',
    '### Append a custom widget',
    '',
    'Add a widget targeting this slot in your site configuration (`site.config.tsx`):',
    '',
    '```tsx',
    "import { SiteConfig, WidgetOperationTypes } from '@openedx/frontend-base';",
    '',
    'const MyWidget = () => <div>Custom content</div>;',
    '',
    'const siteConfig: Partial<SiteConfig> = {',
    '  slots: [',
    '    {',
    `      slotId: '${slot.slotId}',`,
    "      id: 'org.example.widget.custom.v1',",
    '      op: WidgetOperationTypes.APPEND,',
    '      component: MyWidget,',
    '    },',
    '  ],',
    '};',
    '```'
  );

  if (defaultWidgets.length > 0) {
    const firstWidget = defaultWidgets[0];
    lines.push(
      '',
      '### Replace a default widget',
      '',
      'Use `WidgetOperationTypes.REPLACE` with `targetId` to swap out the built-in widget:',
      '',
      '```tsx',
      "import { SiteConfig, WidgetOperationTypes } from '@openedx/frontend-base';",
      '',
      'const CustomReplacement = () => <div>Custom replacement</div>;',
      '',
      'const siteConfig: Partial<SiteConfig> = {',
      '  slots: [',
      '    {',
      `      slotId: '${slot.slotId}',`,
      "      id: 'org.example.widget.replacement.v1',",
      `      targetId: '${firstWidget.widgetId}',`,
      '      op: WidgetOperationTypes.REPLACE,',
      '      component: CustomReplacement,',
      '    },',
      '  ],',
      '};',
      '```'
    );
  }

  return lines.join('\n');
}

export function buildBaseSlotEntry(opts: {
  displayName: string;
  slot: RenderedBaseSlot;
  defaultWidgets: DefaultBaseWidget[];
  sourceUrl: string;
  lastUpdated: string;
}): FrontendSlot {
  const { displayName, slot, defaultWidgets, sourceUrl, lastUpdated } = opts;
  const readmeContent = buildBaseSlotReadme({
    displayName,
    slot,
    defaultWidgets,
    sourceUrl,
  });

  return {
    id: displayName,
    appId: 'frontend-base',
    appName: 'Base slots',
    slotId: slot.slotId,
    filePath: slot.filePath,
    description: extractDescription(readmeContent),
    readmeContent,
    sourceUrl,
    lastUpdated,
    readmePresent: false,
    hasExamples: false,
    isSynthetic: true,
  };
}

function filePreferenceScore(filePath: string): number {
  if (/(?:Shell|Header|Footer|Layout)\.tsx$/i.test(filePath)) return 2;
  return 1;
}

export async function collectFrontendBaseSlots(opts?: {
  ref?: string;
}): Promise<{ app: FrontendSlotApp; slots: FrontendSlot[] }> {
  const repoResp = await octokit.rest.repos.get({
    owner: 'openedx',
    repo: 'frontend-base',
  });

  const ref = opts?.ref ?? repoResp.data.default_branch;
  const repoUrl = repoResp.data.html_url;

  const treeResp = await octokit.rest.git.getTree({
    owner: 'openedx',
    repo: 'frontend-base',
    tree_sha: ref,
    recursive: '1',
  });

  const shellFiles = treeResp.data.tree
    .filter(
      (entry): entry is { path: string; type: string } =>
        entry.type === 'blob' &&
        typeof entry.path === 'string' &&
        entry.path.startsWith('shell/') &&
        !entry.path.startsWith('shell/dev/') &&
        !entry.path.startsWith('shell/testMocks/') &&
        !/\.(test|messages)\./.test(entry.path) &&
        /\.(ts|tsx)$/.test(entry.path)
    )
    .map((entry) => entry.path)
    .sort();

  const fileContents = new Map<string, string>();
  const batchSize = 8;

  for (let i = 0; i < shellFiles.length; i += batchSize) {
    const batch = shellFiles.slice(i, i + batchSize);
    const results = await Promise.all(
      batch.map(async (path) => ({
        path,
        content: await getTextFile({
          owner: 'openedx',
          repo: 'frontend-base',
          path,
          ref,
        }),
      }))
    );

    for (const item of results) {
      if (item.content !== null) {
        fileContents.set(item.path, item.content);
      }
    }
  }

  const slotsById = new Map<string, RenderedBaseSlot>();
  const widgetsBySlotId = new Map<string, DefaultBaseWidget[]>();

  for (const [filePath, content] of fileContents.entries()) {
    for (const rendered of extractRenderedSlotsFromSource(content, filePath)) {
      const existing = slotsById.get(rendered.slotId);
      if (!existing || filePreferenceScore(filePath) > filePreferenceScore(existing.filePath)) {
        slotsById.set(rendered.slotId, rendered);
      }
    }

    if (filePath === 'shell/app.ts' || filePath === 'shell/header/app.tsx' || filePath === 'shell/footer/app.tsx') {
      for (const widget of extractDefaultWidgetsFromSource(content, filePath)) {
        const list = widgetsBySlotId.get(widget.slotId) ?? [];
        list.push(widget);
        widgetsBySlotId.set(widget.slotId, list);
      }
    }
  }

  const usedDisplayNames = new Set<string>();
  const now = new Date().toISOString();
  const slots: FrontendSlot[] = [];

  for (const slot of Array.from(slotsById.values()).sort((a, b) => a.slotId.localeCompare(b.slotId))) {
    let displayName = slotIdToDisplayName(slot.slotId);
    if (usedDisplayNames.has(displayName)) {
      const versionMatch = slot.slotId.match(/\.(v\d+)$/);
      const suffix = versionMatch ? capitalize(versionMatch[1]) : 'Alt';
      displayName = `${displayName}${suffix}`;
    }
    usedDisplayNames.add(displayName);

    const sourceUrl = `${repoUrl}/blob/${ref}/${slot.filePath}#L${slot.line}`;
    const defaultWidgets = widgetsBySlotId.get(slot.slotId) ?? [];
    slots.push(
      buildBaseSlotEntry({
        displayName,
        slot,
        defaultWidgets,
        sourceUrl,
        lastUpdated: now,
      })
    );
  }

  slots.sort((a, b) => a.id.localeCompare(b.id));

  const app: FrontendSlotApp = {
    id: 'frontend-base',
    name: 'Base slots',
    description: 'Native shell, header, and footer slots built into @openedx/frontend-base.',
    repository: repoUrl,
    owner: 'openedx',
    topics: repoResp.data.topics || [],
    slotsCount: slots.length,
    hasSlotsDir: true,
  };

  return { app, slots };
}
