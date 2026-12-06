import { Badge, Button, Card } from '@openedx/paragon';
import { ArrowBack } from '@openedx/paragon/icons';
import ParagonProvider from './ParagonProvider';
import StaticTable from './StaticTable';

type DataClass = {
  name: string;
  dataKey?: string;
  description?: string;
  attributes?: { name: string; type: string; description?: string }[];
};

type Event = {
  namespace: string;
  eventType: string;
  description?: string;
  filePath: string;
  lastUpdated: string;
  dataClasses?: DataClass[];
};

export default function EventDetails({ event, backHref }: { event: Event; backHref: string }) {
  const summary = [
    { field: 'Namespace', value: event.namespace },
    { field: 'Event Type', value: event.eventType, code: true },
    ...(event.description ? [{ field: 'Description', value: event.description }] : []),
    { field: 'File Path', value: event.filePath, code: true },
    { field: 'Last Updated', value: new Date(event.lastUpdated).toLocaleDateString() },
  ];

  return (
    <ParagonProvider>
      <Card className="mb-4">
        <Card.Section className="p-0">
          <dl className="mb-0">
            {summary.map((row, index) => (
              <div key={row.field} className={`d-md-flex px-4 py-3 ${index > 0 ? 'border-top' : ''}`}>
                <dt className="flex-shrink-0 mb-1 mb-md-0" style={{ width: '11rem' }}>{row.field}</dt>
                <dd className="mb-0 text-break">{row.code ? <code>{row.value}</code> : row.value}</dd>
              </div>
            ))}
          </dl>
        </Card.Section>
      </Card>

      {event.dataClasses && event.dataClasses.length > 0 && (
        <section className="mb-4">
          <h2 className="mb-3">Event Data</h2>
          {event.dataClasses.map((dataClass) => (
            <Card key={dataClass.name} className="mb-3">
              <Card.Header
                title={dataClass.name}
                subtitle={dataClass.description}
                actions={dataClass.dataKey ? <Badge variant="light"><code>{dataClass.dataKey}</code></Badge> : undefined}
              />
              {dataClass.attributes && dataClass.attributes.length > 0 && (
                <Card.Section>
                  <StaticTable
                    title="Attributes"
                    columns={[
                      { header: 'Name', key: 'name', strong: true },
                      { header: 'Type', key: 'type', code: true },
                      { header: 'Description', key: 'description' },
                    ]}
                    rows={dataClass.attributes}
                  />
                </Card.Section>
              )}
            </Card>
          ))}
        </section>
      )}

      <Button as="a" href={backHref} variant="tertiary" size="sm" iconBefore={ArrowBack}>
        Back to Events
      </Button>
    </ParagonProvider>
  );
}
