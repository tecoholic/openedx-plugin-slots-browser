import type { ReactNode } from 'react';
import { Card, Hyperlink } from '@openedx/paragon';
import ParagonProvider from './ParagonProvider';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-4">
      <h2 className="mb-2">{title}</h2>
      {children}
    </section>
  );
}

export default function AboutContent() {
  return (
    <ParagonProvider>
      <Card as="article">
        <Card.Section className="catalog-prose">
          <h1 className="mb-4">About Open edX Plugins Browser</h1>

          <Section title="What is this?">
            <p>
              The Open edX Plugins Browser is an automatically updated catalog of all frontend plugin slots available
              across Open edX's ecosystem of micro-frontend applications (MFEs).
            </p>
          </Section>

          <Section title="Why does this exist?">
            <p>
              Open edX adopted a plugin-based architecture for frontend customization using the{' '}
              <strong>Frontend Plugin Framework (FPF)</strong>. This lets site operators and developers extend MFEs
              without forking core code.
            </p>
            <p>
              Discovering available plugin slots previously required manual repository browsing. This catalog
              centralizes that information.
            </p>
          </Section>

          <Section title="How does it work?">
            <p>This site collects data from the Open edX GitHub organization every day:</p>
            <ol>
              <li>GitHub Actions runs a scheduled task to fetch frontend repositories.</li>
              <li>
                Each repository is scanned for a <code>/src/plugin-slots</code> directory (Frontend Plugin Framework)
                and <code>/src/slots</code> (the newer <code>frontend-base</code> architecture, tracked separately under{' '}
                <strong>Frontend Slots</strong>).
              </li>
              <li>Metadata is extracted from README files and TypeScript definitions.</li>
              <li>Data is stored in JSON and committed to this repository.</li>
              <li>Astro generates static HTML from that data.</li>
              <li>The site is deployed to GitHub Pages.</li>
            </ol>
          </Section>

          <Section title="What can I do with this information?">
            <ul>
              <li>Understand available customization points in each MFE.</li>
              <li>Inspect properties and operations each slot supports.</li>
              <li>Find source code for each plugin slot.</li>
              <li>Integrate custom plugins into Open edX.</li>
            </ul>
          </Section>

          <Section title="How do I use plugin slots?">
            <p>
              See{' '}
              <Hyperlink
                destination="https://docs.openedx.org/en/latest/site_ops/how-tos/use-frontend-plugin-slots.html"
                target="_blank"
              >
                Open edX documentation on Frontend Plugin Slots
              </Hyperlink>{' '}
              for detailed instructions.
            </p>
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
                Confirm plugin slots are documented in <code>/src/plugin-slots</code>.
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
