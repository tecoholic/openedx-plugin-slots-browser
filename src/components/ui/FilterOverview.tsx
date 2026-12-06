import { Alert, Badge, Card, Col, Hyperlink, Row } from '@openedx/paragon';
import { Info } from '@openedx/paragon/icons';
import ParagonProvider from './ParagonProvider';

type Filter = {
  filterType: string;
  category: string;
  description?: string;
  sourceUrl: string;
  filePath: string;
  repository: string;
  trigger?: { repository: string; path: string; function: string };
};

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="mb-2">
      <div className="x-small text-uppercase text-gray-500 font-weight-bold">{label}</div>
      <code className="text-break">{value}</code>
    </div>
  );
}

export default function FilterOverview({ filter }: { filter: Filter }) {
  return (
    <ParagonProvider>
      <div className="mb-4">
        <div className="d-flex flex-wrap align-items-center mb-3" style={{ gap: '0.5rem' }}>
          <code className="bg-white border rounded px-2 py-1 text-break">{filter.filterType}</code>
          <Badge variant="info">{filter.category}</Badge>
        </div>
        {filter.description && (
          <Alert variant="info" icon={Info}>
            {filter.description}
          </Alert>
        )}
        <Row>
          <Col lg={6} className="mb-3">
            <Card className="h-100">
              <Card.Header title="Location" size="sm" />
              <Card.Section>
                <p className="text-break">
                  <Hyperlink destination={filter.sourceUrl} target="_blank">
                    {filter.filePath}
                  </Hyperlink>
                </p>
                <p className="small text-gray-700 mb-0">
                  Repository:{' '}
                  <Hyperlink destination={filter.repository} target="_blank">
                    openedx-filters
                  </Hyperlink>
                </p>
              </Card.Section>
            </Card>
          </Col>
          {filter.trigger && (
            <Col lg={6} className="mb-3">
              <Card className="h-100">
                <Card.Header title="Trigger Information" size="sm" />
                <Card.Section>
                  <Field label="Repository" value={filter.trigger.repository} />
                  <Field label="Path" value={filter.trigger.path} />
                  <Field label="Function" value={filter.trigger.function} />
                </Card.Section>
              </Card>
            </Col>
          )}
        </Row>
      </div>
    </ParagonProvider>
  );
}
