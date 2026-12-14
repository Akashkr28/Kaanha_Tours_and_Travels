import {
  Briefcase,
  Car,
  Map,
  Package,
  ShieldCheck,
  Plane,
  Users,
  type LucideIcon,
} from 'lucide-react';
import type { Service } from '../data/types';

export const serviceIcons: Record<Service['icon'], LucideIcon> = {
  package: Package,
  car: Car,
  plane: Plane,
  users: Users,
  briefcase: Briefcase,
  shield: ShieldCheck,
  map: Map,
};
