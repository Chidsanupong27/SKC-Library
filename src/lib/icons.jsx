// Maps the icon name used in src/config/modules.js to an actual lucide-react
// component. Add new icons here as needed (keep names in sync with modules.js).
import {
  Compass,
  Car,
  CalendarClock,
  FileText,
  ListTree,
  Filter,
  Palette,
  Database,
  BookOpen,
} from "lucide-react";

export const ICONS = {
  Compass,
  Car,
  CalendarClock,
  FileText,
  ListTree,
  Filter,
  Palette,
  Database,
  BookOpen,
};

export function Icon({ name, ...props }) {
  const Cmp = ICONS[name] || BookOpen;
  return <Cmp {...props} />;
}
