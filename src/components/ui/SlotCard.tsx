import { Badge, Button, Card, Icon } from '@openedx/paragon';
import { Close, Code, Launch, Warning } from '@openedx/paragon/icons';

export type SlotSummary = {
  id: string;
  title: string;
  slotId?: string;
  href: string;
  sourceUrl: string;
  description?: string;
  readmePresent?: boolean;
  hasExamples?: boolean;
  isSynthetic?: boolean;
  /** Component slots link straight to GitHub. */
  external?: boolean;
};

export default function SlotCard({ slot }: { slot: SlotSummary }) {
  const linkProps = slot.external ? { target: '_blank', rel: 'noopener noreferrer' } : {};

  return (
    <Card id={slot.id} className="h-100 catalog-card">
      <Card.Section className="d-flex flex-column h-100">
        <h3 className="h4 text-break mb-2">
          <a href={slot.href} {...linkProps}>
            {slot.title}
          </a>
        </h3>
        {slot.slotId && <code className="d-block x-small text-break mb-2">{slot.slotId}</code>}
        <div className="d-flex flex-wrap mb-2" style={{ gap: '0.25rem' }}>
          {slot.isSynthetic && (
            <Badge variant="warning" className="d-inline-flex align-items-center">
              <Icon src={Warning} size="xs" className="mr-1" /> Auto-generated (no README)
            </Badge>
          )}
          {!slot.readmePresent && !slot.isSynthetic && (
            <Badge variant="danger" className="d-inline-flex align-items-center">
              <Icon src={Close} size="xs" className="mr-1" /> README missing
            </Badge>
          )}
          {slot.hasExamples && (
            <Badge variant="success" className="d-inline-flex align-items-center">
              <Icon src={Code} size="xs" className="mr-1" /> Example code
            </Badge>
          )}
          {slot.readmePresent && !slot.hasExamples && (
            <Badge variant="warning" className="d-inline-flex align-items-center">
              <Icon src={Warning} size="xs" className="mr-1" /> Example missing
            </Badge>
          )}
        </div>
        {slot.description && <p className="small text-gray-700 mb-3">{slot.description}</p>}
        <div className="mt-auto d-flex justify-content-end">
          <Button
            as="a"
            href={slot.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            variant="tertiary"
            size="sm"
            iconAfter={Launch}
          >
            View on GitHub
          </Button>
        </div>
      </Card.Section>
    </Card>
  );
}
