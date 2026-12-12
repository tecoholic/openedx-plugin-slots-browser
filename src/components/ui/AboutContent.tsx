import type { ReactNode } from 'react';
import { Card, Hyperlink } from '@openedx/paragon';
import ParagonProvider from './ParagonProvider';
import { withBasePath } from '../../lib/paths';
import { releaseOptions } from '../../lib/release-config';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-4">
      <h2 className="mb-2">{title}</h2>
      {children}
    </section>
  );
}

export default function AboutContent({ basePath }: { basePath: string }) {
  const mainBasePath = releaseOptions[0].basePath;

  return (
    <ParagonProvider>
      <Card as="article">
        <Card.Section className="catalog-prose">
          <h1 className="mb-4">About Open edX Plugins Browser</h1>

          <Section title="What is this?">
            <p>
              The Open edX Plugins Browser is an automatically updated catalog of extensibility points across Open
              edX's ecosystem, covering{' '}
              <a href={withBasePath(basePath, '/mfes')}>
                <strong>Plugin Slots</strong>
              </a>{' '}
              (Frontend Plugin Framework),{' '}
              <a href={withBasePath(basePath, '/frontend-slots')}>
                <strong>Frontend Slots</strong>
              </a>{' '}
              (the newer <code>frontend-base</code> architecture, including native{' '}
              <a href={withBasePath(mainBasePath, '/frontend-slots/frontend-base')}>
                <strong>Base slots</strong>
              </a>
              ),{' '}
              <a href={withBasePath(basePath, '/filters')}>
                <strong>Backend Filters</strong>
              </a>
              , and{' '}
              <a href={withBasePath(basePath, '/events')}>
                <strong>Backend Events</strong>
              </a>
              .
            </p>
          </Section>

          <Section title="Why does this exist?">
            <p>
              Open edX supports frontend customization through two plugin architectures: the{' '}
              <strong>Frontend Plugin Framework (FPF)</strong> (slots in <code>src/plugin-slots</code>) and the newer{' '}
              <strong>OEP-65</strong> composable <code>frontend-base</code> architecture (app slots in{' '}
              <code>src/slots</code> plus native shell, header, and footer <strong>Base slots</strong>). Both let site
              operators and developers extend MFEs without forking core code.
            </p>
            <p>
              Because Open edX MFEs are migrating gradually from FPF to <code>frontend-base</code>, this catalog tracks
              both slot systems independently alongside backend filters and events so you can discover every available
              hook in one place.
            </p>
          </Section>

          <Section title="How does it work?">
            <p>This site collects data from the Open edX GitHub organization every day:</p>
            <ol>
              <li>
                GitHub Actions runs a scheduled workflow to fetch Open edX frontend and backend repositories.
              </li>
              <li>
                Legacy MFEs and header/footer components are scanned in <code>/src/plugin-slots</code> for{' '}
                <a href={withBasePath(basePath, '/mfes')}>Plugin Slots</a>.
              </li>
              <li>
                <code>openedx/frontend-base</code> (<code>shell/</code>) is scanned for native{' '}
                <a href={withBasePath(mainBasePath, '/frontend-slots/frontend-base')}>Base slots</a>, and{' '}
                <code>frontend-base</code> MFEs are scanned in <code>/src/slots</code> for{' '}
                <a href={withBasePath(basePath, '/frontend-slots')}>Frontend Slots</a>.
              </li>
              <li>
                <code>openedx/openedx-filters</code> and <code>openedx/openedx-events</code> are parsed for{' '}
                <a href={withBasePath(basePath, '/filters')}>Backend Filters</a> and{' '}
                <a href={withBasePath(basePath, '/events')}>Backend Events</a>.
              </li>
              <li>Data is stored in JSON and committed to this repository.</li>
              <li>Astro generates static HTML from that data and deploys it to GitHub Pages.</li>
            </ol>
          </Section>

          <Section title="What can I do with this information?">
            <ul>
              <li>
                Browse customization points across both{' '}
                <a href={withBasePath(basePath, '/mfes')}>Plugin Slots</a> and{' '}
                <a href={withBasePath(basePath, '/frontend-slots')}>Frontend Slots</a> (including{' '}
                <a href={withBasePath(mainBasePath, '/frontend-slots/frontend-base')}>Base slots</a>).
              </li>
              <li>Inspect canonical slot IDs, props, default widgets, and usage examples.</li>
              <li>
                Discover <a href={withBasePath(basePath, '/filters')}>Backend Filters</a> and{' '}
                <a href={withBasePath(basePath, '/events')}>Backend Events</a> with payloads and triggers.
              </li>
              <li>Jump directly to the upstream source definitions on GitHub.</li>
            </ul>
          </Section>

          <Section title="Guides and Documentation">
            <h3 className="h4 mt-3 mb-2">Frontend Slots (frontend-base / OEP-65)</h3>
            <ul>
              <li>
                <a href={withBasePath(basePath, '/frontend-slots')}>Browse Frontend Slots</a> and{' '}
                <a href={withBasePath(mainBasePath, '/frontend-slots/frontend-base')}>
                  Browse frontend-base Native Base Slots
                </a>{' '}
                in this catalog.
              </li>
              <li>
                <Hyperlink
                  destination="https://open-edx-proposals.readthedocs.io/en/latest/architectural-decisions/oep-0065-arch-frontend-composability.html"
                  target="_blank"
                >
                  OEP-65: Frontend Composability
                </Hyperlink>{' '}
                — architectural specification for the composable frontend and slot system.
              </li>
              <li>
                <Hyperlink destination="https://github.com/openedx/frontend-base" target="_blank">
                  openedx/frontend-base Repository
                </Hyperlink>{' '}
                — runtime, shell, header, and footer implementation.
              </li>
              <li>
                <Hyperlink
                  destination="https://github.com/openedx/frontend-base/blob/main/docs/how_tos/migrate-frontend-app.md"
                  target="_blank"
                >
                  Frontend App Migration How-To
                </Hyperlink>{' '}
                — guide for migrating an MFE to <code>frontend-base</code>.
              </li>
              <li>
                <Hyperlink
                  destination="https://github.com/openedx/frontend-base/blob/main/docs/decisions/0009-slot-naming-and-lifecycle.rst"
                  target="_blank"
                >
                  ADR 0009: Slot Naming and Lifecycle
                </Hyperlink>{' '}
                and{' '}
                <Hyperlink
                  destination="https://github.com/openedx/frontend-base/blob/main/docs/decisions/0016-shell-layout-replacement-seams.rst"
                  target="_blank"
                >
                  ADR 0016: Shell Layout Replacement Seams
                </Hyperlink>{' '}
                — conventions for slot IDs, widget operations, and layout replacement.
              </li>
              <li>
                <Hyperlink destination="https://github.com/openedx/frontend-template-site" target="_blank">
                  openedx/frontend-template-site
                </Hyperlink>{' '}
                — template site repository showing how apps and slot customizations are configured together.
              </li>
            </ul>

            <h3 className="h4 mt-3 mb-2">Plugin Slots (Frontend Plugin Framework)</h3>
            <ul>
              <li>
                <a href={withBasePath(basePath, '/mfes')}>Browse Legacy Plugin Slots</a> in this catalog.
              </li>
              <li>
                <Hyperlink
                  destination="https://docs.openedx.org/en/latest/site_ops/how-tos/use-frontend-plugin-slots.html"
                  target="_blank"
                >
                  Open edX Documentation on Frontend Plugin Slots
                </Hyperlink>{' '}
                — official operator guide for configuring FPF plugin slots.
              </li>
              <li>
                <Hyperlink destination="https://github.com/openedx/sample-plugin/tree/main/frontend" target="_blank">
                  Frontend Plugin Implementation Guide (sample-plugin)
                </Hyperlink>{' '}
                — example frontend plugin configurations.
              </li>
            </ul>

            <h3 className="h4 mt-3 mb-2">Backend Filters &amp; Events</h3>
            <ul>
              <li>
                <Hyperlink
                  destination="https://docs.openedx.org/projects/openedx-filters/en/open-release-sumac.master/how-tos/using-filters.html"
                  target="_blank"
                >
                  How to Use Open edX Filters
                </Hyperlink>
              </li>
              <li>
                <Hyperlink
                  destination="https://docs.openedx.org/projects/openedx-events/en/stable/how-tos/using-events.html"
                  target="_blank"
                >
                  Using Open edX Events
                </Hyperlink>
              </li>
            </ul>
          </Section>

          <Section title="What about the data?">
            <p>
              All data is collected from publicly available Open edX repositories. The browser source code is open
              source on{' '}
              <Hyperlink destination="https://github.com/tecoholic/openedx-plugin-slots-browser" target="_blank">
                GitHub
              </Hyperlink>
              .
            </p>
          </Section>

          <Section title="Is something missing or wrong?">
            <ol className="mb-0">
              <li>
                Confirm plugin slots are documented in <code>/src/plugin-slots</code> (for FPF MFEs), frontend slots are
                documented in <code>/src/slots</code> (for <code>frontend-base</code> MFEs), or native shell slots are
                defined in <code>shell/</code> of <code>openedx/frontend-base</code>.
              </li>
              <li>
                Open an issue in the relevant{' '}
                <Hyperlink destination="https://github.com/openedx" target="_blank">
                  Open edX repository
                </Hyperlink>
                .
              </li>
              <li>
                Or report it in{' '}
                <Hyperlink destination="https://github.com/tecoholic/openedx-plugin-slots-browser/issues" target="_blank">
                  this browser's repository
                </Hyperlink>
                .
              </li>
            </ol>
          </Section>
        </Card.Section>
      </Card>
    </ParagonProvider>
  );
}
