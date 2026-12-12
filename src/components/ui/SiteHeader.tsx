import { Container, Form, Icon, Nav, Navbar } from '@openedx/paragon';
import { Extension, FilterAlt, Info, Layers, Notifications, Power } from '@openedx/paragon/icons';
import ParagonProvider from './ParagonProvider';
import SiteSearch from './SiteSearch';
import type { SearchItem } from '../../lib/search-index';

const NAV_ICONS = {
  mfes: Extension,
  frontendSlots: Layers,
  filters: FilterAlt,
  events: Notifications,
  about: Info,
};

export type NavItem = { key: keyof typeof NAV_ICONS; href: string; label: string; active: boolean };
export type ReleaseLink = { slug: string; label: string; targetPath: string };

interface Props {
  homeHref: string;
  release: string;
  releaseLinks: ReleaseLink[];
  navItems: NavItem[];
  searchItems: SearchItem[];
}

function ReleaseSelect({
  release,
  releaseLinks,
  className,
}: Pick<Props, 'release' | 'releaseLinks'> & { className?: string }) {
  const current = releaseLinks.find((option) => option.slug === release);
  return (
    <div className={className}>
      <Form.Control
        as="select"
        size="sm"
        aria-label="Select release"
        value={current?.targetPath}
        onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
          window.location.href = e.target.value;
        }}
      >
        {releaseLinks.map((option) => (
          <option key={option.slug} value={option.targetPath}>
            {option.label}
          </option>
        ))}
      </Form.Control>
    </div>
  );
}

export default function SiteHeader({ homeHref, release, releaseLinks, navItems, searchItems }: Props) {
  return (
    <ParagonProvider>
      <Navbar expand="lg" bg="white" className="catalog-navbar border-bottom px-0 py-2">
        <Container size="xl" className="d-flex flex-wrap align-items-center">
          {/* Paragon's Navbar.Brand defaults to as="nav"/bsPrefix="navbar", which renders a non-link. */}
          <Navbar.Brand
            as="a"
            bsPrefix="navbar-brand"
            href={homeHref}
            className="d-flex align-items-center mr-3 text-primary"
          >
            <span className="catalog-brand-icon d-inline-flex align-items-center justify-content-center rounded-circle mr-2">
              <Icon src={Power} size="sm" />
            </span>
            <span className="d-none d-xl-inline font-weight-bold">Open edX Plugins System Catalog</span>
            <span className="d-xl-none font-weight-bold">Open edX Catalog</span>
          </Navbar.Brand>
          <ReleaseSelect
            release={release}
            releaseLinks={releaseLinks}
            className="catalog-release-select d-none d-md-block mr-lg-3"
          />
          <Navbar.Toggle aria-controls="catalog-nav" className="ml-auto" />

          <div className="catalog-search-slot order-last order-lg-0 flex-lg-grow-1 mt-2 mt-lg-0 mr-lg-3">
            <SiteSearch items={searchItems} />
          </div>

          <Navbar.Collapse id="catalog-nav" className="flex-grow-0">
            <Nav className="ml-auto align-items-lg-center">
              {navItems.map((item) => (
                <Nav.Link
                  key={item.key}
                  href={item.href}
                  active={item.active}
                  aria-current={item.active ? 'page' : undefined}
                  className="d-flex align-items-center catalog-nav-link"
                >
                  <Icon src={NAV_ICONS[item.key]} size="sm" className="mr-1" />
                  {item.label}
                </Nav.Link>
              ))}
              <div className="d-md-none py-2">
                <ReleaseSelect release={release} releaseLinks={releaseLinks} />
              </div>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>
    </ParagonProvider>
  );
}
