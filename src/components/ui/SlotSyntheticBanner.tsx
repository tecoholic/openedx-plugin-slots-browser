import { Alert, Hyperlink } from '@openedx/paragon';
import { Warning } from '@openedx/paragon/icons';
import ParagonProvider from './ParagonProvider';

interface Props {
  sourceUrl: string;
  filePath?: string;
}

export default function SlotSyntheticBanner({ sourceUrl, filePath }: Props) {
  return (
    <ParagonProvider>
      <Alert variant="warning" icon={Warning} className="mb-4">
        <Alert.Heading>Auto-generated documentation (no upstream README)</Alert.Heading>
        <p className="mb-0">
          This page is not from a <code>README.md</code> file in <code>openedx/frontend-base</code>. It was
          auto-generated based on slot and default widget values parsed from the source code
          {filePath && (
            <>
              {' '}
              (<code>{filePath}</code>)
            </>
          )}
          . See the{' '}
          <Hyperlink destination={sourceUrl} target="_blank" rel="noopener noreferrer">
            source code on GitHub
          </Hyperlink>{' '}
          for the authoritative definition.
        </p>
      </Alert>
    </ParagonProvider>
  );
}
