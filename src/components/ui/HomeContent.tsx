import { Alert, Button, Card, Col, Hyperlink, Icon, Row } from '@openedx/paragon';
import { ArrowForward, Extension, FilterAlt, Info, Layers, Notifications } from '@openedx/paragon/icons';
import ParagonProvider from './ParagonProvider';
import { withBasePath } from '../../lib/paths';

type Metric = {
  title: string;
  value: number;
  footnoteMarker?: boolean;
  icon: React.ComponentType;
  href: string;
  cta: string;
  variant: 'primary' | 'brand' | 'info' | 'success';
  details: { label: string; value: number }[];
  footnote?: string;
};

interface Props {
  basePath: string;
  slotCount: number;
  documentedCount: number;
  examplesCount: number;
  frontendSlotCount: number;
  frontendDocumentedCount: number;
  frontendExamplesCount: number;
  filterCount: number;
  filterDomains: number;
  eventCount: number;
  eventNamespaces: number;
  /** Serialized release growth data for the chart; omitted on release pages. */
  growthData?: string;
}

const guides = [
  {
    title: 'Frontend Plugin Implementation Guide',
    body: 'A complete guide that demonstrates how to customize Open edX micro-frontends using the Frontend Plugin Framework.',
    href: 'https://github.com/openedx/sample-plugin/tree/main/frontend',
  },
  {
    title: 'How to use Open edX Filters?',
    body: 'Official documentation covering pipeline step implementation, hook, trigger, and testing.',
    href: 'https://docs.openedx.org/projects/openedx-filters/en/open-release-sumac.master/how-tos/using-filters.html',
  },
  {
    title: 'Using Open edX Events',
    body: 'Official docs covering events: sending, receiving, and testing.',
    href: 'https://docs.openedx.org/projects/openedx-events/en/stable/how-tos/using-events.html',
  },
];

function MetricCard({ metric }: { metric: Metric }) {
  const colorClass = `text-${metric.variant}`;
  return (
    <Card className="h-100">
      <Card.Section className="d-flex flex-column h-100">
        <div className="d-flex align-items-center justify-content-between mb-3">
          <h2 className="h3 mb-0">{metric.title}</h2>
          <Icon src={metric.icon} className={colorClass} />
        </div>
        <p className={`catalog-metric-value mb-3 ${colorClass}`}>
          {metric.value}
          {metric.footnoteMarker && <sup className="h4">*</sup>}
        </p>
        <div className="mb-3">
          <Button as="a" href={metric.href} variant={metric.variant} iconAfter={ArrowForward}>
            {metric.cta}
          </Button>
        </div>
        <div className="mt-auto pt-3 border-top x-small text-gray-700">
          {metric.details.map((detail) => (
            <div key={detail.label} className="d-flex justify-content-between">
              <span className="text-uppercase">{detail.label}</span>
              <span className="font-weight-bold">{detail.value}</span>
            </div>
          ))}
          {metric.footnote && <p className="mt-2 pt-2 border-top mb-0 font-italic text-gray-500">{metric.footnote}</p>}
        </div>
      </Card.Section>
    </Card>
  );
}

export default function HomeContent(props: Props) {
  const metrics: Metric[] = [
    {
      title: 'Frontend Plugin Slots',
      value: props.slotCount,
      footnoteMarker: true,
      icon: Extension,
      href: withBasePath(props.basePath, '/mfes'),
      cta: 'Browse MFE Slots',
      variant: 'primary',
      details: [
        { label: 'With README', value: props.documentedCount },
        { label: 'With Examples', value: props.examplesCount },
      ],
      footnote:
        '* Includes all MFE plugin slots plus header/footer component slots. Component slots are counted once per MFE that uses them.',
    },
    {
      title: 'Frontend Slots',
      value: props.frontendSlotCount,
      icon: Layers,
      href: withBasePath(props.basePath, '/frontend-slots'),
      cta: 'Browse Frontend Slots',
      variant: 'success',
      details: [
        { label: 'With README', value: props.frontendDocumentedCount },
        { label: 'With Examples', value: props.frontendExamplesCount },
      ],
      footnote: 'Slots from the frontend-base architecture (src/slots).',
    },
    {
      title: 'Backend Filters',
      value: props.filterCount,
      icon: FilterAlt,
      href: withBasePath(props.basePath, '/filters'),
      cta: 'Browse Filters',
      variant: 'brand',
      details: [{ label: 'Domains', value: props.filterDomains }],
    },
    {
      title: 'Backend Events',
      value: props.eventCount,
      icon: Notifications,
      href: withBasePath(props.basePath, '/events'),
      cta: 'Browse Events',
      variant: 'info',
      details: [{ label: 'Namespaces', value: props.eventNamespaces }],
    },
  ];

  return (
    <ParagonProvider>
      <Card className="mb-4 bg-primary text-white catalog-hero">
        <Card.Section className="py-5 text-center">
          <h1 className="catalog-hero-title text-white mb-3">Open edX Plugins System Catalog</h1>
          <p className="lead mb-0 mx-auto catalog-measure">
            A continuously updated catalog of Open edX frontend plugin slots, backend filters, and events, with source
            links and documentation to help you extend and customize Open edX without forking core code.
          </p>
        </Card.Section>
      </Card>

      <Row>
        {metrics.map((metric) => (
          <Col key={metric.title} md={6} xl={3} className="mb-4">
            <MetricCard metric={metric} />
          </Col>
        ))}
      </Row>

      {props.growthData && (
        <Card className="mb-4">
          <Card.Header title="Release Trends" subtitle="Counts of slots, filters, and events across releases." />
          <Card.Section>
            <div className="catalog-chart">
              <canvas
                id="release-growth-chart"
                data-growth-chart={props.growthData}
                role="img"
                aria-label="Bar chart of slots, filters, and events by release"
              />
            </div>
          </Card.Section>
        </Card>
      )}

      <Card className="mb-4">
        <Card.Header title="Getting Started" subtitle="Short, curated notes with links to deeper dives." />
        <Card.Section>
          <Row as="ul" className="list-unstyled mb-0">
            {guides.map((guide) => (
              <Col as="li" key={guide.title} lg={4} className="mb-3 mb-lg-0">
                <div className="h-100 border rounded p-3 d-flex flex-column">
                  <h3 className="h4 mb-2">{guide.title}</h3>
                  <p className="small text-gray-700">{guide.body}</p>
                  <Hyperlink destination={guide.href} target="_blank" className="mt-auto">
                    Learn more
                  </Hyperlink>
                </div>
              </Col>
            ))}
          </Row>
        </Card.Section>
      </Card>

      <Alert variant="info" icon={Info}>
        Help improve this catalog via the{' '}
        <Hyperlink destination="https://github.com/tecoholic/openedx-plugin-slots-browser" target="_blank">
          GitHub repository
        </Hyperlink>
        .
      </Alert>
    </ParagonProvider>
  );
}
