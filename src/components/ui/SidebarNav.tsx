import { Badge, Card, Collapsible, Icon, Nav } from '@openedx/paragon';
import { Error as ErrorIcon, ExpandLess, ExpandMore } from '@openedx/paragon/icons';
import ParagonProvider from './ParagonProvider';

export type SidebarLink = { label: string; href: string; active: boolean; warning?: string };
export type SidebarGroup = { key: string; label: string; open: boolean; links: SidebarLink[] };

interface Props {
  heading: string;
  groups: SidebarGroup[];
}

export default function SidebarNav({ heading, groups }: Props) {
  return (
    <ParagonProvider>
      <Card as="aside" className="catalog-sidebar" aria-label={heading}>
        <Card.Section className="p-2">
          <h2 className="x-small text-uppercase font-weight-bold text-gray-500 px-2 pt-1 mb-2">{heading}</h2>
          {groups.map((group) => (
            <Collapsible
              key={group.key}
              styling="basic"
              defaultOpen={group.open}
              iconWhenClosed={<Icon src={ExpandMore} size="sm" />}
              iconWhenOpen={<Icon src={ExpandLess} size="sm" />}
              title={
                <span
                  className="d-flex align-items-center justify-content-between w-100 pr-2"
                  style={{ gap: '0.5rem' }}
                >
                  <span className="text-truncate">{group.label}</span>
                  <Badge variant="light">{group.links.length}</Badge>
                </span>
              }
            >
              <Nav variant="pills" className="flex-column catalog-sidebar-links" as="ul">
                {group.links.map((link, index) => (
                  // The same slot can be listed twice (e.g. an MFE slot and a header component slot).
                  <Nav.Item as="li" key={`${index}-${link.href}`}>
                    <Nav.Link
                      href={link.href}
                      active={link.active}
                      aria-current={link.active ? 'page' : undefined}
                      className="d-flex align-items-center justify-content-between small py-1 px-2"
                    >
                      <span className="text-truncate">{link.label}</span>
                      {link.warning && (
                        <Icon
                          src={ErrorIcon}
                          size="xs"
                          className="text-danger flex-shrink-0 ml-1"
                          title={link.warning}
                        />
                      )}
                    </Nav.Link>
                  </Nav.Item>
                ))}
              </Nav>
            </Collapsible>
          ))}
        </Card.Section>
      </Card>
    </ParagonProvider>
  );
}
