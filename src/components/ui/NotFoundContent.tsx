import { Button, Card } from '@openedx/paragon';
import ParagonProvider from './ParagonProvider';

export default function NotFoundContent({ homeHref }: { homeHref: string }) {
  return (
    <ParagonProvider>
      <Card className="mx-auto text-center" style={{ maxWidth: '40rem' }}>
        <Card.Section className="py-5">
          <h1 className="mb-3">Page Not Found</h1>
          <p className="text-gray-700">The page you are looking for does not exist or has moved.</p>
          <Button as="a" href={homeHref} variant="primary">
            Go to Home
          </Button>
        </Card.Section>
      </Card>
    </ParagonProvider>
  );
}
