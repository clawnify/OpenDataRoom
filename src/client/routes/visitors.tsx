import { useEffect, useState } from "react";
import { api, fmtDuration, timeAgo, type Visitor } from "../api";
import { Button, Empty, SearchInput, TableSkeleton, Toolbar } from "../components/ui";

export default function Visitors() {
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const t = setTimeout(
      () =>
        api
          .visitors({ page, search: search || undefined })
          .then((r) => {
            setVisitors(r.visitors);
            setTotal(r.total);
            setLoaded(true);
          })
          .catch(() => setLoaded(true)),
      search ? 250 : 0,
    );
    return () => clearTimeout(t);
  }, [page, search]);

  const pages = Math.max(1, Math.ceil(total / 25));

  return (
    <>
      <Toolbar title="Visitors" subtitle={total ? `${total} identified by email` : undefined}>
        {visitors.length > 0 || search ? (
          <SearchInput
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            placeholder="Search by email"
            label="Search visitors"
          />
        ) : null}
      </Toolbar>

      {!loaded ? (
        <TableSkeleton />
      ) : visitors.length === 0 ? (
        search ? (
          <Empty title={`No visitors match “${search}”`} action={<Button variant="ghost" onClick={() => setSearch("")}>Clear search</Button>} />
        ) : (
          <Empty
            title="No identified visitors yet"
            hint="Visitors appear here once someone opens a link that asks for an email."
          />
        )
      ) : (
        // The table is the page: it runs directly on the pane.
        <div className="overflow-x-auto">
          <table className="w-full text-[0.8125rem] leading-5">
            <thead>
              <tr className="border-b border-border text-left text-muted">
                <th className="h-8 whitespace-nowrap px-3 font-medium first:pl-4">Email</th>
                <th className="data h-8 whitespace-nowrap px-3 font-medium text-right">Visits</th>
                <th className="data h-8 whitespace-nowrap px-3 font-medium text-right">Documents</th>
                <th className="data h-8 whitespace-nowrap px-3 font-medium text-right">Total time</th>
                <th className="h-8 whitespace-nowrap px-3 font-medium last:pr-4">Last seen</th>
              </tr>
            </thead>
            <tbody>
              {visitors.map((v) => (
                <tr key={v.email} className="border-b border-rule transition-colors hover:bg-sunken">
                  <td className="px-3 py-1.5 font-medium first:pl-4">{v.email}</td>
                  <td className="data whitespace-nowrap px-3 py-1.5 text-right">{v.visits}</td>
                  <td className="data whitespace-nowrap px-3 py-1.5 text-right">{v.documents}</td>
                  <td className="data whitespace-nowrap px-3 py-1.5 text-right">{fmtDuration(v.total_seconds)}</td>
                  <td className="whitespace-nowrap px-3 py-1.5 text-muted last:pr-4">{timeAgo(v.last_seen)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pages > 1 ? (
        <div className="flex items-center justify-end gap-2 px-4 py-3">
          <Button disabled={page <= 1} onClick={() => setPage(page - 1)}>
            Previous
          </Button>
          <span className="data text-[0.8125rem] text-muted">
            {page} / {pages}
          </span>
          <Button disabled={page >= pages} onClick={() => setPage(page + 1)}>
            Next
          </Button>
        </div>
      ) : null}
    </>
  );
}
