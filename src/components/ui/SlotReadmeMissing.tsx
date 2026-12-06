import { Alert } from '@openedx/paragon';
import { Description } from '@openedx/paragon/icons';
import ParagonProvider from './ParagonProvider';

export default function SlotReadmeMissing() {
  return (
    <ParagonProvider>
      <Alert variant="warning" icon={Description}>
        No README documentation available for this plugin slot.
      </Alert>
    </ParagonProvider>
  );
}
