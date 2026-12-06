import type { ReactNode } from 'react';
import { Card } from '@openedx/paragon';

interface Props {
  id?: string;
  title?: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  className?: string;
  children?: ReactNode;
}

/** A Paragon Card with an optional header; children may be Astro slot content (including islands). */
export default function SectionCard({ id, title, subtitle, actions, className, children }: Props) {
  return (
    <Card id={id} className={className}>
      {(title || subtitle || actions) && <Card.Header title={title} subtitle={subtitle} actions={actions} />}
      <Card.Section>{children}</Card.Section>
    </Card>
  );
}
