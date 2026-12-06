import type { ReactNode } from 'react';
import { IntlProvider } from 'react-intl';

/**
 * Every React island rendered by Astro is its own React root, so each one needs
 * the i18n context that several Paragon components (Alert, Hyperlink, DataTable...) expect.
 */
export default function ParagonProvider({ children }: { children: ReactNode }) {
  return (
    <IntlProvider locale="en" defaultLocale="en" messages={{}}>
      {children}
    </IntlProvider>
  );
}
