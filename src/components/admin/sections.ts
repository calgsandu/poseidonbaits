import {
  BookOpen,
  Fish,
  FolderTree,
  Layers,
  Newspaper,
  Package,
  Settings,
  ShoppingBag,
  Sun,
  Users,
} from "lucide-react";

/** The admin menu. `group` only adds space above: selling, then content. */
export const ADMIN_SECTIONS = [
  { href: "/admin", label: "Azi", icon: Sun },
  { href: "/admin/comenzi", label: "Comenzi", icon: ShoppingBag },
  { href: "/admin/produse", label: "Produse", icon: Package },
  { href: "/admin/categorii", label: "Categorii", icon: FolderTree },
  { href: "/admin/variante", label: "Variante", icon: Layers },
  { href: "/admin/utilizatori", label: "Utilizatori", icon: Users },
  { href: "/admin/blog", label: "Blog", icon: Newspaper, group: true },
  { href: "/admin/galerie", label: "Capturi", icon: Fish },
  { href: "/admin/pagini", label: "Pagini", icon: BookOpen },
  { href: "/admin/setari", label: "Setări", icon: Settings },
];

export function isActiveSection(href: string, pathname: string): boolean {
  return href === "/admin"
    ? pathname === href
    : pathname === href || pathname.startsWith(`${href}/`);
}
