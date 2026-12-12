import { Alert, Badge, Card, Col, Hyperlink, Icon, Row } from '@openedx/paragon';
import { Extension, Info } from '@openedx/paragon/icons';
import ParagonProvider from './ParagonProvider';

export type MfeSummary = {
  id: string;
  name: string;
  href: string;
  description?: string;
  repository: string;
  pluginSlotsCount: number;
  topics?: string[];
};

export default function MfeGrid({
  mfes,
  slotLabel = 'plugin slots',
  emptyMessage,
}: {
  mfes: MfeSummary[];
  slotLabel?: string;
  emptyMessage?: string;
}) {
  return (
    <ParagonProvider>
      {mfes.length === 0 && emptyMessage ? (
        <Alert variant="info" icon={Info}>
          {emptyMessage}
        </Alert>
      ) : (
        <Row>
          {mfes.map((mfe) => (
            <Col key={mfe.id} md={6} xl={4} className="mb-4">
              <Card className="h-100 catalog-card">
                <Card.Section className="d-flex flex-column h-100">
                  <h2 className="h3 mb-2">
                    <a href={mfe.href}>{mfe.name}</a>
                  </h2>
                  <p className="small text-gray-700">{mfe.description || 'No description available'}</p>
                  {mfe.topics && mfe.topics.length > 0 && (
                    <div className="d-flex flex-wrap mb-3" style={{ gap: '0.25rem' }}>
                      {mfe.topics.map((topic) => (
                        <Badge key={topic} variant="light">
                          {topic}
                        </Badge>
                      ))}
                    </div>
                  )}
                  <div
                    className="mt-auto pt-3 border-top d-flex flex-wrap align-items-center justify-content-between small"
                    style={{ gap: '0.5rem' }}
                  >
                    <span className="d-inline-flex align-items-center text-primary font-weight-bold">
                      <Icon src={Extension} size="xs" className="mr-1" />
                      {mfe.pluginSlotsCount} {slotLabel}
                    </span>
                    <Hyperlink destination={mfe.repository} target="_blank">
                      View on GitHub
                    </Hyperlink>
                  </div>
                </Card.Section>
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </ParagonProvider>
  );
}
