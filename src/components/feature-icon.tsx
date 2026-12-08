import { CalendarCheck, LayoutGrid, MessageCircleHeart, Store, Users, Wallet, type LucideProps } from "lucide-react";

const icons = {
  dashboard: LayoutGrid,
  budget: Wallet,
  guests: Users,
  checklist: CalendarCheck,
  vendors: Store,
  assistant: MessageCircleHeart,
} as const;

/** Thin line icon for each planning tool. */
export function FeatureIcon({ id, ...props }: { id: string } & LucideProps) {
  const Icon = icons[id as keyof typeof icons] ?? LayoutGrid;
  return <Icon strokeWidth={1.25} aria-hidden="true" {...props} />;
}
