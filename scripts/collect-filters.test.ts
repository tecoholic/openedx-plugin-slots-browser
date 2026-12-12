import assert from 'node:assert/strict';
import { test } from 'node:test';

import { extractFilterClasses } from './collect-filters.js';

test('stops Purpose description before Usage section', () => {
  const content = `
class ManagementCommandContextmanagerRequested(OpenEdxPublicFilter):
    """
    Filter used to wrap Django management command execution in a context manager.

    Purpose:
        Wraps every management command in shared setup and teardown logic.

    Usage:
        Configure a pipeline step for this filter:
            OPEN_EDX_FILTERS_CONFIG = {}

    Filter Type:
        org.openedx.management.command.contextmanager.requested.v1

    Trigger:
        - Repository: openedx/edx-platform
        - Path: manage.py
        - Function or Method: __main__
    """

    filter_type = "org.openedx.management.command.contextmanager.requested.v1"

    @classmethod
    def run_filter(cls, command_name: str) -> str:
        """
        Process the command.

        Arguments:
            command_name (str): name of the management command.

        Returns:
            str: the wrapped command name.
        """
        return command_name
`;

  const filters = extractFilterClasses(content, 'src/openedx_filters/management/filters.py', 'main');
  assert.equal(filters.length, 1);
  assert.equal(
    filters[0].description,
    'Wraps every management command in shared setup and teardown logic.'
  );
  assert.equal(filters[0].category, 'management');
  assert.deepEqual(filters[0].returns, [
    { type: 'str', description: 'the wrapped command name.' },
  ]);
});

test('parses both bulleted and non-bulleted Returns entries while skipping tuple headers', () => {
  const content = `
class BulletedReturnFilter(OpenEdxPublicFilter):
    """
    Purpose:
        Filter with bulleted tuple return values.

    Filter Type:
        org.openedx.content_authoring.example.v1
    """

    filter_type = "org.openedx.content_authoring.example.v1"

    @classmethod
    def run_filter(cls, url: str, org: str) -> tuple[str, str]:
        """
        Run filter.

        Arguments:
            url (str): requested URL.
            org (str): course org.

        Returns:
            tuple[str, str]:
                - str: the modified URL of the page requested by the user.
                - str: the course org.
        """
        return url, org


class UnbulletedReturnFilter(OpenEdxPublicFilter):
    """
    Purpose:
        Filter with non-bulleted return value.

    Filter Type:
        org.openedx.authentication.example.v1
    """

    filter_type = "org.openedx.authentication.example.v1"

    @classmethod
    def run_filter(cls, context: dict) -> dict:
        """
        Run filter.

        Arguments:
            context (dict): template context dict.

        Returns:
            dict: the (possibly modified) context.
        """
        return context
`;

  const filters = extractFilterClasses(content, 'src/openedx_filters/test/filters.py', 'main');
  assert.equal(filters.length, 2);
  assert.deepEqual(filters[0].returns, [
    { type: 'str', description: 'the modified URL of the page requested by the user.' },
    { type: 'str', description: 'the course org.' },
  ]);
  assert.deepEqual(filters[1].returns, [
    { type: 'dict', description: 'the (possibly modified) context.' },
  ]);
});
