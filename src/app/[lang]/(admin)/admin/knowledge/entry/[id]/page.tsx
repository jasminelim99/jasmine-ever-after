import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { href } from "@/i18n/paths";
import { isAdmin } from "@/lib/admin/session";
import { getKnowledgeStore } from "@/lib/assistant/kb/store";
import { Notice } from "@/components/admin/ui";
import { EntryForm } from "@/components/admin/knowledge-forms";
import { Tabs } from "../../../enquiries/guard";
import { saveEntry } from "../../actions";

type Props = PageProps<"/[lang]/admin/knowledge/entry/[id]">;

export default function EntryPage({ params }: Props) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-card bg-paper/60" />}>
      <Edit params={params} />
    </Suspense>
  );
}

async function Edit({ params }: { params: Props["params"] }) {
  const [locale, dict, { id }] = await Promise.all([getLocale(), getDictionary(), params]);
  if (!(await isAdmin())) redirect(`/${locale}/admin/login`);
  const k = dict.admin.kb;
  const store = getKnowledgeStore();
  const kb = await store.load();
  const entry = id === "new" ? null : (kb.entries.find((e) => e.id === id) ?? undefined);
  const back = href(locale, "/admin/knowledge");
  return (
    <>
      <Tabs locale={locale} dict={dict} active="knowledge" />
      <Link href={back} className="inline-flex min-h-10 items-center gap-2 text-[14px] text-muted hover:text-brown">
        <ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" />
        {k.form.back}
      </Link>
      <h1 className="mt-3 mb-8 text-[clamp(2.2rem,4.4vw,3.2rem)] leading-[1.04]">{entry ? k.form.titleEdit : k.form.titleNew}</h1>
      {!store.editable ? (
        <Notice title={k.readOnly}><p>{k.readOnlyLine}</p></Notice>
      ) : entry === undefined ? (
        <Notice title={k.form.notFound} />
      ) : (
        <div className="max-w-3xl">
          <EntryForm k={k} locale={locale} entry={entry} categories={[...kb.categories].sort((a, b) => a.sort - b.sort)} action={saveEntry} cancel={entry ? `${back}#${entry.id}` : back} />
        </div>
      )}
    </>
  );
}
