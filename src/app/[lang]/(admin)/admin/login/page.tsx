import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { adminConfig, isAdmin } from "@/lib/admin/session";
import { EnvList, Notice, adminControl } from "@/components/admin/ui";
import { buttonBase, buttonStyles } from "@/components/ui/button-link";
import { login } from "../actions";

export default function LoginPage({ searchParams }: PageProps<"/[lang]/admin/login">) {
  return (
    <Suspense>
      <Login searchParams={searchParams} />
    </Suspense>
  );
}

async function Login({ searchParams }: { searchParams: PageProps<"/[lang]/admin/login">["searchParams"] }) {
  const [locale, dict, sp] = await Promise.all([getLocale(), getDictionary(), searchParams]);
  const t = dict.admin.login;
  const config = adminConfig();
  if (config.ready && (await isAdmin())) redirect(`/${locale}/admin/enquiries`);
  const e = sp.e === "wrong" ? t.wrong : sp.e === "limited" ? t.limited : null;

  return (
    <div className="mx-auto max-w-md pt-6 sm:pt-12">
      <h1 className="text-[clamp(2.2rem,5vw,3rem)] leading-[1.05]">{t.title}</h1>
      <p className="mt-3 text-[15px] text-muted">{t.line}</p>
      <div className="mt-8">
        {!config.ready ? (
          <Notice title={t.notConfigured} tone="warn">
            <p>{t.notConfiguredLine}</p>
            <EnvList names={config.missing} />
          </Notice>
        ) : (
          <form action={login} className="rounded-card border border-line bg-paper p-6 shadow-paper sm:p-8">
            <input type="hidden" name="lang" value={locale} />
            <label htmlFor="password" className="mb-2 block text-[14px] font-medium">
              {t.password}
            </label>
            <input id="password" name="password" type="password" required autoComplete="current-password" autoFocus className={adminControl} aria-invalid={!!e || undefined} aria-describedby={e ? "login-error" : undefined} />
            {e && (
              <p id="login-error" role="alert" className="mt-2 text-[13px] text-[#9a4b41]">
                {e}
              </p>
            )}
            <button type="submit" className={`${buttonBase} ${buttonStyles.solid} mt-6 w-full px-7`}>
              {t.submit}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
