import { getDictionary } from "@/i18n/dictionaries";
import { SimplePage } from "@/components/simple-page";

export default async function AboutPage() {
  const dict = await getDictionary();
  return (
    <SimplePage title={dict.pages.about.title}>
      {dict.pages.about.body.map((p) => (
        <p key={p}>{p}</p>
      ))}
    </SimplePage>
  );
}
