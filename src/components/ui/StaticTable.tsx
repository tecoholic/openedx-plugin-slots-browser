import { DataTable } from '@openedx/paragon';
import ParagonProvider from './ParagonProvider';

export type StaticColumn = {
  header: string;
  key: string;
  /** Render the cell value as inline code. */
  code?: boolean;
  /** Render the cell value in bold. */
  strong?: boolean;
};

interface Props {
  columns: StaticColumn[];
  rows: Record<string, string | undefined>[];
  title?: string;
}

/** A server-rendered Paragon DataTable, used for read-only tables that need no sorting or filtering. */
export default function StaticTable({ columns, rows, title }: Props) {
  const tableColumns = columns.map((column) => ({
    Header: column.header,
    accessor: column.key,
    Cell: ({ value }: { value?: string }) => {
      if (!value) return <span className="text-gray-500">—</span>;
      if (column.code) return <code className="text-break">{value}</code>;
      if (column.strong) return <span className="font-weight-bold">{value}</span>;
      return <span>{value}</span>;
    },
  }));

  return (
    <ParagonProvider>
      <section className="mb-4">
        {title && <h3 className="h3 mb-3">{title}</h3>}
        <div className="catalog-table bg-white border rounded">
          <DataTable itemCount={rows.length} data={rows} columns={tableColumns}>
            <DataTable.Table />
          </DataTable>
        </div>
      </section>
    </ParagonProvider>
  );
}
