import { Alert } from '@openedx/paragon';
import { Error as ErrorIcon } from '@openedx/paragon/icons';
import ParagonProvider from './ParagonProvider';

type FilterException = { name: string; description: string };

export default function ExceptionList({ exceptions }: { exceptions: FilterException[] }) {
  return (
    <ParagonProvider>
      <section className="mb-4">
        <h3 className="h3 mb-3">Exceptions</h3>
        {exceptions.map((exc) => (
          <Alert key={exc.name} variant="danger" icon={ErrorIcon}>
            <Alert.Heading>
              <code>{exc.name}</code>
            </Alert.Heading>
            <p className="mb-0">{exc.description}</p>
          </Alert>
        ))}
      </section>
    </ParagonProvider>
  );
}
