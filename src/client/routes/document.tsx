import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Eye, Plus } from "lucide-react";
import {
  api,
  fmtBytes,
  fmtDate,
  fmtDuration,
  timeAgo,
  type Doc,
  type DocAnalytics,
  type Link,
  type Visit,
} from "../api";
import { PageBarChart } from "../components/chart";
import { LinkDialog, LinksTable } from "../components/links";
import { Button, Card, CompletionRing, ConfirmDialog, Empty, SectionTitle, Skeleton, Stat, TableSkeleton, Toolbar, Zone } from "../components/ui";

const PdfPreview = lazy(() => import("../components/pdf-preview"));

export default function DocumentDetail() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const [doc, setDoc] = useState<Doc | null>(null);
  const [analytics, setAnalytics] = useState<DocAnalytics | null>(null);
  const [links, setLinks] = useState<Link[]>([]);
  const [visits, setVisits] = useState<Visit[]>([]);
  const [visitTotal, setVisitTotal] = useState(0);
  const [visitPage, setVisitPage] = useState(1);
  const [creating, setCreating] = useState(false);
  const [previewing, setPreviewing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [missing, setMissing] = useState(false);

  const load = useCallback(async () => {
    try {
      const [d, a, l] = await Promise.all([api.document(id), api.documentAnalytics(id), api.documentLinks(id)]);
      setDoc(d);
      setAnalytics(a);
      setLinks(l.links);
    } catch {
      setMissing(true);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    api
      .documentVisits(id, visitPage)
      .then((r) => {
        setVisits(r.visits);
        setVisitTotal(r.total);
      })
      .catch(() => {});
  }, [id, visitPage]);

  if (missing) {
    return (
      <>
        <Toolbar title="Document not found" back={{ to: "/documents", label: "Back to documents" }} />
        <Empty title="This document no longer exists." action={<Button onClick={() => navigate("/documents")}>Back to documents</Button>} />
      </>
    );
  }
  if (!doc || !analytics) {
    return (
      <>
        <Toolbar title={<Skeleton className="h-3 w-48" />} back={{ to: "/documents", label: "Back to documents" }} />
        <div aria-busy="true" className="space-y-6 p-6">
          <Card>
            <Zone>
              <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="space-y-2">
                    <Skeleton className="h-5 w-12" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                ))}
              </div>
            </Zone>
            <Zone>
              <Skeleton className="h-32 w-full rounded-md" />
            </Zone>
          </Card>
          <div className="-mx-6">
            <TableSkeleton rows={3} />
          </div>
        </div>
      </>
    );
  }

  const t = analytics.totals;
  const visitPages = Math.max(1, Math.ceil(visitTotal / 25));

  return (
    <>
      <Toolbar
        title={doc.name}
        back={{ to: "/documents", label: "Back to documents" }}
        subtitle={`${doc.page_count} pages · ${fmtBytes(doc.size_bytes)} · added ${fmtDate(doc.created_at)}`}
      >
        <Button onClick={() => setPreviewing(true)}>
          <Eye className="size-4" />
          <span className="sr-only sm:not-sr-only">Preview</span>
        </Button>
        <Button variant="danger" onClick={() => setConfirmDelete(true)}>
          Delete
        </Button>
        <Button variant="primary" onClick={() => setCreating(true)}>
          <Plus className="size-4" />
          <span className="sr-only sm:not-sr-only">Create link</span>
        </Button>
      </Toolbar>

      <div className="space-y-6 p-6">
        <Card>
          <Zone>
            <SectionTitle>Engagement</SectionTitle>
            <div className="mt-4 grid grid-cols-2 gap-6 sm:grid-cols-4">
              <Stat label="Visits" value={t.visits} meta={`${t.unique_viewers} unique ${t.unique_viewers === 1 ? "viewer" : "viewers"}`} />
              <Stat label="Avg. time" value={fmtDuration(t.avg_seconds)} meta={`${fmtDuration(t.total_seconds)} total`} />
              <Stat label="Completion" value={`${Math.round(t.avg_completion * 100)}%`} meta="average share of pages read" />
              <Stat label="Downloads" value={t.downloads} meta={links.some((l) => l.allow_download === 1) ? "downloads allowed" : "downloads off"} />
            </div>
          </Zone>
          <Zone>
            <SectionTitle right={`average seconds per page · ${doc.page_count} pages`}>Time per page</SectionTitle>
            <div className="mt-4">
              {analytics.per_page.length ? (
                <PageBarChart perPage={analytics.per_page} pageCount={analytics.page_count} />
              ) : (
                <p className="py-8 text-center text-sm text-muted">No reading data yet — it appears as soon as someone opens a link.</p>
              )}
            </div>
          </Zone>
        </Card>

        <section>
          <div className="mb-3">
            <SectionTitle count={links.length}>Links</SectionTitle>
          </div>
          <LinksTable
            links={links}
            onCreateClick={() => setCreating(true)}
            onUpdate={async (linkId, input) => {
              await api.updateLink(linkId, input);
              await load();
            }}
            onDelete={async (linkId) => {
              await api.deleteLink(linkId);
              await load();
            }}
          />
        </section>

        <section>
          <div className="mb-3">
            <SectionTitle count={visitTotal}>Visits</SectionTitle>
          </div>
          {visits.length === 0 ? (
            <Empty title="No visits yet" hint="Send a link — every open lands here with reading time and completion." />
          ) : (
            <div className="-mx-6 overflow-x-auto">
              <table className="w-full text-[0.8125rem] leading-5">
                <thead>
                  <tr className="border-b border-border text-left text-muted">
                    <th className="h-8 whitespace-nowrap px-3 font-medium first:pl-6">Visitor</th>
                    <th className="h-8 whitespace-nowrap px-3 font-medium">Link</th>
                    <th className="data h-8 whitespace-nowrap px-3 font-medium text-right">Duration</th>
                    <th className="h-8 whitespace-nowrap px-3 font-medium">Completion</th>
                    <th className="data h-8 whitespace-nowrap px-3 font-medium text-right">Downloads</th>
                    <th className="h-8 whitespace-nowrap px-3 font-medium last:pr-6">When</th>
                  </tr>
                </thead>
                <tbody>
                  {visits.map((v) => (
                    <tr key={v.id} className="border-b border-rule transition-colors hover:bg-sunken">
                      <td className="px-3 py-1.5 font-medium first:pl-6">{v.email || "Anonymous"}</td>
                      <td className="max-w-40 truncate px-3 py-1.5 text-muted">{v.link_name || "Untitled link"}</td>
                      <td className="data whitespace-nowrap px-3 py-1.5 text-right">{fmtDuration(v.total_seconds)}</td>
                      <td className="px-3 py-1.5">
                        <CompletionRing fraction={v.completion} />
                      </td>
                      <td className="data whitespace-nowrap px-3 py-1.5 text-right">{v.downloaded}</td>
                      <td className="px-3 py-1.5 text-muted last:pr-6">{timeAgo(v.last_seen_at || v.started_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {visitPages > 1 ? (
            <div className="mt-4 flex items-center justify-end gap-2">
              <Button disabled={visitPage <= 1} onClick={() => setVisitPage(visitPage - 1)}>
                Previous
              </Button>
              <span className="data text-[0.8125rem] text-muted">
                {visitPage} / {visitPages}
              </span>
              <Button disabled={visitPage >= visitPages} onClick={() => setVisitPage(visitPage + 1)}>
                Next
              </Button>
            </div>
          ) : null}
        </section>
      </div>

      {previewing && <Suspense fallback={<p role="status">Loading preview…</p>}><PdfPreview url={`/api/documents/${doc.id}/file`} name={doc.name} onClose={() => setPreviewing(false)} /></Suspense>}

      {creating ? (
        <LinkDialog
          open
          onClose={() => setCreating(false)}
          onSave={async (input) => {
            await api.createDocumentLink(id, input);
            await load();
          }}
        />
      ) : null}
      <ConfirmDialog
        open={confirmDelete}
        title="Delete this document?"
        body={`“${doc.name}” will be removed along with its links and all their analytics. This cannot be undone.`}
        confirmLabel="Delete document"
        onClose={() => setConfirmDelete(false)}
        onConfirm={async () => {
          await api.deleteDocument(id);
          navigate("/documents");
        }}
      />
    </>
  );
}
