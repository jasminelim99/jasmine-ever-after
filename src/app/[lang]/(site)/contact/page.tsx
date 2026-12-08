import { getDictionary } from "@/i18n/dictionaries";
import { SimplePage } from "@/components/simple-page";

export default async function Page() {
  const dict = await getDictionary();
  return (
    <SimplePage title={dict.pages.contact.title}>
      <p>{dict.pages.contact.body}</p>
    </SimplePage>
  );
}
