import Link from "next/link";

const links = [
  { href: "/dashboard", label: "الرئيسية" },
  { href: "/dashboard/twin/profile", label: "هويتي وشخصيتي" },
  { href: "/dashboard/twin/memories", label: "ذاكرتي" },
  { href: "/dashboard/twin/chat", label: "تحدث مع توأمك" },
];

export function TwinNav() {
  return (
    <nav className="twin-nav" aria-label="قائمة التوأم الرقمي">
      {links.map((link) => <Link href={link.href} key={link.href}>{link.label}</Link>)}
    </nav>
  );
}
