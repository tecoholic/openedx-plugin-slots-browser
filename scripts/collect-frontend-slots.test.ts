import assert from 'node:assert/strict';
import { test } from 'node:test';

import { extractSlotId } from './collect-frontend-slots.js';
import { extractDescription } from './collect-plugins.js';
import {
  buildBaseSlotEntry,
  buildBaseSlotReadme,
  extractDefaultWidgetsFromSource,
  extractRenderedSlotsFromSource,
  slotIdToDisplayName,
} from './lib/frontend-base-slots.js';

test('extracts backticked Slot ID heading', () => {
  const content = [
    '# Auxiliary Sidebar Slot',
    '',
    '### Slot ID: `org.openedx.frontend.slot.learning.auxiliarySidebar.v1`',
    '',
    '## Description',
    'Renders the auxiliary sidebar.',
  ].join('\n');

  assert.equal(extractSlotId(content), 'org.openedx.frontend.slot.learning.auxiliarySidebar.v1');
});

test('extracts unbackticked Slot ID heading case-insensitively', () => {
  const content = [
    '# Some Slot',
    '',
    '## slot id: org.openedx.frontend.slot.account.additionalProfileFields.v1  ',
  ].join('\n');

  assert.equal(extractSlotId(content), 'org.openedx.frontend.slot.account.additionalProfileFields.v1');
});

test('returns undefined when no Slot ID heading exists', () => {
  const content = [
    '# Some Slot',
    '',
    '## Description',
    'No explicit slot id heading here.',
  ].join('\n');

  assert.equal(extractSlotId(content), undefined);
});

test('slotIdToDisplayName converts frontend-base slot IDs into PascalCase slot names', () => {
  assert.equal(slotIdToDisplayName('org.openedx.frontend.slot.layout.main.v1'), 'LayoutMainSlot');
  assert.equal(slotIdToDisplayName('org.openedx.frontend.slot.header.desktopLeft.v1'), 'HeaderDesktopLeftSlot');
  assert.equal(
    slotIdToDisplayName('org.openedx.frontend.slot.header.courseNavigationBar.extraContent.v1'),
    'HeaderCourseNavigationBarExtraContentSlot'
  );
  assert.equal(
    slotIdToDisplayName('org.openedx.frontend.slot.footer.desktopCenterLink1.v1'),
    'FooterDesktopCenterLink1Slot'
  );
});

test('extractRenderedSlotsFromSource parses single-line, multiline, and layout slots with line numbers', () => {
  const source = [
    'import { Slot } from "../runtime";',
    '',
    'export default function Example() {',
    '  return (',
    '    <div>',
    '      <Slot id="org.openedx.frontend.slot.layout.main.v1" layout={DefaultLayout} />',
    '      <Slot',
    '        id="org.openedx.frontend.slot.header.desktopLeft.v1"',
    '      />',
    '    </div>',
    '  );',
    '}',
  ].join('\n');

  const slots = extractRenderedSlotsFromSource(source, 'shell/DefaultLayout.tsx');
  assert.deepEqual(slots, [
    {
      slotId: 'org.openedx.frontend.slot.layout.main.v1',
      filePath: 'shell/DefaultLayout.tsx',
      line: 6,
      layout: 'DefaultLayout',
    },
    {
      slotId: 'org.openedx.frontend.slot.header.desktopLeft.v1',
      filePath: 'shell/DefaultLayout.tsx',
      line: 7,
    },
  ]);
});

test('extractDefaultWidgetsFromSource parses component, element, prepend, and condition entries', () => {
  const source = `
    const config = {
      slots: [
        {
          slotId: 'org.openedx.frontend.slot.header.main.v1',
          id: 'org.openedx.frontend.widget.header.main.v1',
          op: WidgetOperationTypes.APPEND,
          component: Header,
          condition: {
            callback: isChromeVisible,
          }
        },
        {
          slotId: 'org.openedx.frontend.slot.header.mobileMenuLinks.v1',
          id: 'org.openedx.frontend.widget.header.mobileMenuLanguage.v1',
          op: WidgetOperationTypes.PREPEND,
          element: <LanguageMenuCollapsible className="d-sm-none" />,
        },
        {
          slotId: 'org.openedx.frontend.slot.footer.desktopCenterLinks.v1',
          id: 'org.openedx.frontend.widget.footer.desktopCenterLink1.v1',
          op: WidgetOperationTypes.APPEND,
          element: (
            <Slot id="org.openedx.frontend.slot.footer.desktopCenterLink1.v1" layout={LabeledLinkColumn} />
          ),
        }
      ]
    };
  `;

  const widgets = extractDefaultWidgetsFromSource(source, 'shell/header/app.tsx');
  assert.equal(widgets.length, 3);
  assert.deepEqual(widgets[0], {
    slotId: 'org.openedx.frontend.slot.header.main.v1',
    widgetId: 'org.openedx.frontend.widget.header.main.v1',
    op: 'APPEND',
    target: 'Header',
    condition: 'callback: isChromeVisible',
    filePath: 'shell/header/app.tsx',
  });
  assert.deepEqual(widgets[1], {
    slotId: 'org.openedx.frontend.slot.header.mobileMenuLinks.v1',
    widgetId: 'org.openedx.frontend.widget.header.mobileMenuLanguage.v1',
    op: 'PREPEND',
    target: '<LanguageMenuCollapsible />',
    filePath: 'shell/header/app.tsx',
  });
  assert.deepEqual(widgets[2], {
    slotId: 'org.openedx.frontend.slot.footer.desktopCenterLinks.v1',
    widgetId: 'org.openedx.frontend.widget.footer.desktopCenterLink1.v1',
    op: 'APPEND',
    target: '<Slot />',
    filePath: 'shell/header/app.tsx',
  });
});

test('buildBaseSlotReadme generates README compatible with slotId, description, and examples parsers', () => {
  const readme = buildBaseSlotReadme({
    displayName: 'HeaderDesktopLeftSlot',
    slot: {
      slotId: 'org.openedx.frontend.slot.header.desktopLeft.v1',
      filePath: 'shell/header/desktop/DesktopLayout.tsx',
      line: 19,
    },
    defaultWidgets: [
      {
        slotId: 'org.openedx.frontend.slot.header.desktopLeft.v1',
        widgetId: 'org.openedx.frontend.widget.header.desktopLogo.v1',
        op: 'APPEND',
        target: '<Logo />',
        filePath: 'shell/header/app.tsx',
      },
    ],
    sourceUrl: 'https://github.com/openedx/frontend-base/blob/main/shell/header/desktop/DesktopLayout.tsx#L19',
  });

  assert.equal(extractSlotId(readme), 'org.openedx.frontend.slot.header.desktopLeft.v1');
  assert.equal(extractDescription(readme), 'Left side of the desktop header bar.');
  assert.match(readme, /^#+\s+examples?/im);
  assert.match(readme, /org\.openedx\.frontend\.widget\.header\.desktopLogo\.v1/);
  assert.match(readme, /WidgetOperationTypes\.REPLACE/);
});

test('buildBaseSlotEntry marks synthesized frontend-base slots as synthetic without upstream README or examples', () => {
  const entry = buildBaseSlotEntry({
    displayName: 'HeaderDesktopLeftSlot',
    slot: {
      slotId: 'org.openedx.frontend.slot.header.desktopLeft.v1',
      filePath: 'shell/header/desktop/DesktopLayout.tsx',
      line: 19,
    },
    defaultWidgets: [
      {
        slotId: 'org.openedx.frontend.slot.header.desktopLeft.v1',
        widgetId: 'org.openedx.frontend.widget.header.desktopLogo.v1',
        op: 'APPEND',
        target: '<Logo />',
        filePath: 'shell/header/app.tsx',
      },
    ],
    sourceUrl: 'https://github.com/openedx/frontend-base/blob/main/shell/header/desktop/DesktopLayout.tsx#L19',
    lastUpdated: '2026-12-20T00:00:00.000Z',
  });

  assert.equal(entry.id, 'HeaderDesktopLeftSlot');
  assert.equal(entry.appId, 'frontend-base');
  assert.equal(entry.appName, 'Base slots');
  assert.equal(entry.readmePresent, false);
  assert.equal(entry.hasExamples, false);
  assert.equal(entry.isSynthetic, true);
  assert.ok(entry.readmeContent);
  assert.equal(extractSlotId(entry.readmeContent), 'org.openedx.frontend.slot.header.desktopLeft.v1');
  assert.match(entry.readmeContent, /org\.openedx\.frontend\.widget\.header\.desktopLogo\.v1/);
});
