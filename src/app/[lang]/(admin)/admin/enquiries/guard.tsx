import { redirect } from "next/navigation";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { isAdmin } from "@/lib/admin/session";
import { getStore, storageConfig, type EnquiryStore } from "@/lib/enquiry/store";
import { AdminTabs, EnvList, Notice } from "@/components/admin/ui";
import { buttonBase, buttonStyles } from "@/components/ui/button-link";
import { logout } from "../actions";

/** Signed-in check plus the storage the admin pages read from. */
export async function adminStore(locale: Locale): Promise<EnquiryStore | null> {
  if (!(await isAdmin())) redirect(`/${locale}/admin/login`);
  return getStore();
}

export function NoStorage({ dict }: { dict: Dictionary }) {
  return (
    <Notice title={dict.admin.storage.notConfigured} tone="warn">
      <p>{dict.admin.storage.notConfiguredLine}</p>
      <EnvList names={storageConfig().missing} />
    </Notice>
  );
}

export function LocalFileBanner({ dict, kind }: { dict: Dictionary; kind: EnquiryStore["kind"] }) {
  if (kind !== "local-file") return null;
  return <p className="mb-6 rounded-soft border border-dashed border-taupe bg-paper px-4 py-3 text-[13px] text-muted">{dict.admin.storage.localFile}</p>;
}

export function LogoutButton({ locale, label }: { locale: Locale; label: string }) {
  return (
    <form action={logout}>
      <input type="hidden" name="lang" value={locale} />
      <button type="submit" className={`${buttonBase} ${buttonStyles.outline} min-h-10 px-5 text-[14px]`}>
        {label}
      </button>
    </form>
  );
}

export function Tabs({ locale, dict, active }: { locale: Locale; dict: Dictionary; active: "enquiries" | "knowledge" }) {
  return (
    <AdminTabs
      items={[
        { label: dict.admin.tabs.enquiries, href: `/${locale}/admin/enquiries`, active: active === "enquiries" },
        { label: dict.admin.tabs.knowledge, href: `/${locale}/admin/knowledge`, active: active === "knowledge" },
      ]}
    />
  );
}
