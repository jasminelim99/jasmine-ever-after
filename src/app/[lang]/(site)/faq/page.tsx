import { getDictionary } from "@/i18n/dictionaries";
import { SimplePage } from "@/components/simple-page";

export default async function FaqPage() {
  const dict = await getDictionary();
  return (
    <SimplePage title={dict.pages.faq.title}>
      <div className="divide-y divide-line border-y border-line">
        {dict.pages.faq.items.map((item, i) => (
          <details key={item.q} open={i === 0} className="group py-2">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 font-serif text-[22px] text-charcoal">
              {item.q}
              <span aria-hidden="true" className="text-taupe transition-transform group-open:rotate-45">+</span>
            </summary>
            <p className="pb-4">{item.a}</p>
          </details>
        ))}
      </div>
    </SimplePage>
  );
}
