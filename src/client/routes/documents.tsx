import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Upload } from "lucide-react";
import { api, fmtBytes, fmtDate, timeAgo, type Doc } from "../api";
import { Button, Empty, SearchInput, TableSkeleton, Toolbar } from "../components/ui";

export default function Documents() {
  const navigate = useNavigate();
  const [docs, setDocs] = useState<Doc[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [uploading, setUploading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);

  const load = useCallback(async (p: number, s: string) => {
    const res = await api.documents({ page: p, search: s || undefined });
    setDocs(res.documents);
    setTotal(res.total);
    setLoaded(true);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => load(page, search).catch(() => setError("Unable to load documents. Reload to try again.")), search ? 250 : 0);
    return () => clearTimeout(t);
  }, [page, search, load]);

  const upload = async (file: File) => {
    setUploading(true);
    setError("");
    try {
      const doc = await api.uploadDocument(file);
      navigate(`/documents/${doc.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed. Try again.");
    } finally {
      setUploading(false);
    }
  };

  const pages = Math.max(1, Math.ceil(total / 25));

  return (
    <>
      <Toolbar title="Documents" subtitle={total ? `${total} in the library` : undefined}>
        {docs.length > 0 || search ? (
          <SearchInput
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            placeholder="Search by name"
            label="Search documents"
          />
        ) : null}
        <input
          ref={fileInput}
          type="file"
          accept="application/pdf,.pdf"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) upload(f);
            e.target.value = "";
          }}
        />
        {docs.length > 0 || search ? (
          <Button variant="primary" disabled={uploading} onClick={() => fileInput.current?.click()}>
            <Upload className="size-4" />
            {/* On a phone the icon carries it; the name stays for screen readers. */}
            {uploading ? "Uploading…" : <span className="sr-only sm:not-sr-only">Upload document</span>}
          </Button>
        ) : null}
      </Toolbar>

      {error ? <p className="mx-4 mt-4 rounded-sm bg-danger-tint px-3 py-2 text-[0.8125rem] text-danger">{error}</p> : null}
      {!loaded && !error ? (
        <TableSkeleton />
      ) : docs.length === 0 ? (
        search ? (
          <Empty title={`No documents match “${search}”`} action={<Button variant="ghost" onClick={() => setSearch("")}>Clear search</Button>} />
        ) : (
          <Empty
            title="No documents yet"
            hint="Upload a PDF, then create a share link to start tracking who reads it."
            action={
              // The toolbar already holds the one solid button on this screen.
              <Button disabled={uploading} onClick={() => fileInput.current?.click()}>
                <Upload className="size-4" />
                {uploading ? "Uploading…" : "Upload document"}
              </Button>
            }
          />
        )
      ) : (
        // The table is the page: it runs directly on the pane.
        <div className="overflow-x-auto">
          <table className="w-full text-[0.8125rem] leading-5">
            <thead>
              <tr className="border-b border-border text-left text-muted">
                <th className="h-8 px-3 font-medium first:pl-4">Name</th>
                <th className="data h-8 px-3 text-right font-medium">Pages</th>
                <th className="data h-8 px-3 text-right font-medium">Size</th>
                <th className="data h-8 px-3 text-right font-medium">Links</th>
                <th className="data h-8 px-3 text-right font-medium">Visits</th>
                <th className="h-8 whitespace-nowrap px-3 font-medium">Last viewed</th>
                <th className="h-8 px-3 font-medium last:pr-4">Added</th>
              </tr>
            </thead>
            <tbody>
              {docs.map((d) => (
                <tr
                  key={d.id}
                  className="cursor-pointer border-b border-rule transition-colors hover:bg-sunken"
                  onClick={() => navigate(`/documents/${d.id}`)}
                >
                  <td className="px-3 py-1.5 first:pl-4">
                    <button
                      type="button"
                      className="link max-w-md truncate text-left font-medium"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/documents/${d.id}`);
                      }}
                    >
                      {d.name}
                    </button>
                  </td>
                  <td className="data whitespace-nowrap px-3 py-1.5 text-right">{d.page_count}</td>
                  <td className="data whitespace-nowrap px-3 py-1.5 text-right">{fmtBytes(d.size_bytes)}</td>
                  <td className="data whitespace-nowrap px-3 py-1.5 text-right">{d.link_count ?? 0}</td>
                  <td className="data whitespace-nowrap px-3 py-1.5 text-right">{d.visit_count ?? 0}</td>
                  <td className="whitespace-nowrap px-3 py-1.5 text-muted">{timeAgo(d.last_viewed_at)}</td>
                  <td className="data whitespace-nowrap px-3 py-1.5 text-muted last:pr-4">{fmtDate(d.created_at)}</td>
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
