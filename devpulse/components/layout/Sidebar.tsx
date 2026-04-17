import Link from "next/link";
import { BarChart2, Flame, Languages, LayoutDashboard, Settings } from "lucide-react";

const links = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/commits", label: "Commits", icon: BarChart2 },
  { href: "/languages", label: "Languages", icon: Languages },
  { href: "/streaks", label: "Streaks", icon: Flame },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  return (
    <>
      <aside className="hidden w-64 border-r border-slate-800 p-4 lg:block">
        <nav className="space-y-1">
          {links.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} className="flex items-center gap-2 rounded-md px-3 py-2 text-slate-300 hover:bg-slate-800 hover:text-white">
              <Icon size={16} /> {label}
            </Link>
          ))}
        </nav>
      </aside>
      <nav className="fixed bottom-0 left-0 right-0 z-30 flex justify-around border-t border-slate-800 bg-slate-950 p-2 lg:hidden">
        {links.map(({ href, icon: Icon, label }) => (
          <Link key={href} href={href} className="flex flex-col items-center text-xs text-slate-300">
            <Icon size={16} />
            <span>{label}</span>
          </Link>
        ))}
      </nav>
    </>
  );
}
