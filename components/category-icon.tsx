import { createElement } from 'react';
import {
  Activity,
  BatteryCharging,
  Factory,
  LampFloor,
  Lightbulb,
  PackageOpen,
  SolarPanel,
  Spotlight,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import type { CategoryLabel } from '@/lib/catalog/category';

const ICONS: Record<CategoryLabel, LucideIcon> = {
  'Solar Panels & Lighting': SolarPanel,
  'Solar Lights': Lightbulb,
  'Solar Street Lights': LampFloor,
  'Solar Flood Lights': Spotlight,
  'Batteries & Energy Storage': BatteryCharging,
  'Commercial & Industrial Solar': Factory,
  'Complete Solar Systems & Kits': PackageOpen,
  'Inverters, Chargers & MPPTs': Zap,
  'Monitoring & Communication Accessories': Activity,
};

type IconProps = Omit<React.ComponentProps<LucideIcon>, 'ref'>;

/** The drawn icon for a catalogue category, rendered as inline SVG on the server. */
export function CategoryIcon({ category, ...props }: { category: string } & IconProps) {
  return createElement(ICONS[category as CategoryLabel] ?? SolarPanel, props);
}
