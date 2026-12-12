import assert from 'node:assert/strict';
import { test } from 'node:test';

import { extractSlotId } from './collect-frontend-slots.js';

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
