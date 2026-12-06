import { Alert, Button, Col, Row } from '@openedx/paragon';
import { ArrowBack, Error as ErrorIcon, Info } from '@openedx/paragon/icons';
import ParagonProvider from './ParagonProvider';
import SlotCard, { type SlotSummary } from './SlotCard';

export type SlotGroup = { title: string; slots: SlotSummary[] };

interface Props {
  slots: SlotSummary[];
  componentGroups: SlotGroup[];
  missingPluginSlotsDir: boolean;
  backHref: string;
}

function SlotGrid({ slots }: { slots: SlotSummary[] }) {
  return (
    <Row>
      {slots.map((slot) => (
        <Col key={slot.id} md={6} className="mb-4">
          <SlotCard slot={slot} />
        </Col>
      ))}
    </Row>
  );
}

export default function MfeSlots({ slots, componentGroups, missingPluginSlotsDir, backHref }: Props) {
  return (
    <ParagonProvider>
      <section className="mb-4">
        <h2 className="mb-3">Plugin Slots ({slots.length})</h2>

        {missingPluginSlotsDir && (
          <Alert variant="danger" icon={ErrorIcon}>
            This release branch does not include a <code>src/plugin-slots</code> directory for this MFE.
          </Alert>
        )}

        {slots.length === 0 && !missingPluginSlotsDir ? (
          <Alert variant="info" icon={Info}>
            No plugin slots found in this MFE. The <code>src/plugin-slots</code> directory is present but has no slot
            entries this collector can parse.
          </Alert>
        ) : (
          <SlotGrid slots={slots} />
        )}
      </section>

      {componentGroups
        .filter((group) => group.slots.length > 0)
        .map((group) => (
          <section key={group.title} className="mb-4">
            <h2 className="mb-3">{group.title}</h2>
            <SlotGrid slots={group.slots} />
          </section>
        ))}

      <Button as="a" href={backHref} variant="tertiary" size="sm" iconBefore={ArrowBack}>
        Back to MFEs
      </Button>
    </ParagonProvider>
  );
}
