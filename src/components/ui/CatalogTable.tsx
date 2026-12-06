import { useMemo } from 'react';
import { Button, DataTable, TextFilter } from '@openedx/paragon';
import { Launch } from '@openedx/paragon/icons';
import ParagonProvider from './ParagonProvider';

export type CatalogRow = {
  name: string;
  href: string;
  code: string;
  description?: string;
  sourceUrl: string;
};

interface Props {
  rows: CatalogRow[];
  nameHeader: string;
}

type CellProps = { row: { original: CatalogRow } };

export default function CatalogTable({ rows, nameHeader }: Props) {
  const columns = useMemo(
    () => [
      {
        Header: nameHeader,
        accessor: 'name',
        Cell: ({ row }: CellProps) => (
          <div style={{ minWidth: '14rem' }}>
            <a href={row.original.href} className="d-block font-weight-bold">
              {row.original.name}
            </a>
            <code className="d-inline-block mt-1 x-small text-break">{row.original.code}</code>
          </div>
        ),
      },
      {
        Header: 'Description',
        accessor: 'description',
        Cell: ({ row }: CellProps) => <span className="small text-gray-700">{row.original.description || '—'}</span>,
      },
      {
        Header: 'Source',
        accessor: 'sourceUrl',
        disableFilters: true,
        disableSortBy: true,
        Cell: ({ row }: CellProps) => (
          <Button
            as="a"
            href={row.original.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            variant="tertiary"
            size="sm"
            iconAfter={Launch}
            aria-label={`View source for ${row.original.name}`}
          >
            GitHub
          </Button>
        ),
      },
    ],
    [nameHeader],
  );

  return (
    <ParagonProvider>
      <div className="catalog-table">
        <DataTable
          isSortable
          isFilterable
          defaultColumnValues={{ Filter: TextFilter }}
          itemCount={rows.length}
          data={rows}
          columns={columns}
        >
          <DataTable.TableControlBar />
          <DataTable.Table />
          <DataTable.EmptyTable content="No matching entries" />
        </DataTable>
      </div>
    </ParagonProvider>
  );
}
