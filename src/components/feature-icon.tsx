import {
  Armchair,
  CalendarCheck,
  LayoutGrid,
  MessageCircleHeart,
  Settings2,
  Store,
  Users,
  Wallet,
  type LucideProps,
} from "lucide-react";

const icons = {
  dashboard: LayoutGrid,
  budget: Wallet,
  guests: Users,
  checklist: CalendarCheck,
  vendors: Store,
  seating: Armchair,
  assistant: MessageCircleHeart,
  settings: Settings2,
} as const;

/** Thin line icon for each planning tool. */
export function FeatureIcon({ id, ...props }: { id: string } & LucideProps) {
  const Icon = icons[id as keyof typeof icons] ?? LayoutGrid;
  return <Icon strokeWidth={1.25} aria-hidden="true" {...props} />;
}
