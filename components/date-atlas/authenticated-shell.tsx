import Link from "next/link";
import { Button } from "@/components/ui/button";
import { siteName, supportEmail } from "@/lib/seo/site";
import { AtlasIcon } from "./atlas-icon";
import styles from "./authenticated-shell.module.css";

const tabs = [
  { view: "home", href: "/", label: "Discover", icon: "discover-map" },
  { view: "saved", href: "/saved", label: "My dates", icon: "date-book" },
  { view: "wishlist", href: "/wishlist", label: "Wishlist", icon: "heart-tag" },
  { view: "profile", href: "/profile", label: "Profile", icon: "user-round" },
] as const;

export function AccountNavigation({ active, mobile = false }: { active: string; mobile?: boolean }) {
  return <nav className={mobile ? styles.mobile : styles.navigation} aria-label={mobile ? "Mobile navigation" : "Main navigation"}>
    {tabs.map(tab => <Link key={tab.view} href={tab.href} aria-current={active === tab.view ? "page" : undefined}>
      <AtlasIcon name={tab.icon} size={mobile ? 22 : 18} />{tab.label}
    </Link>)}
  </nav>;
}

export function AccountHeader({ active, onPlan, onResume }: { active: string; onPlan: () => void; onResume?: () => void }) {
  return <header className={`atlas-header ${styles.header}`}>
    <Link className="atlas-wordmark" href="/" aria-label={`${siteName} home`}>adal<span>.</span></Link>
    <AccountNavigation active={active} />
    <Button className={styles.plan} size="small" onClick={onResume ?? onPlan}>
      <AtlasIcon name={onResume ? "arrow-right" : "plus"} size={17} />{onResume ? "Continue planning" : "Plan a date"}
    </Button>
  </header>;
}

export function AccountFooter({ active }: { active: string }) {
  return <>
    {active !== "results" && <footer className={styles.footer}>
      <Link href="/about">About</Link><Link href="/partners">Partner with us</Link>
      <Link href="/privacy">Privacy</Link><a href={`mailto:${supportEmail}`}>Support</a>
    </footer>}
    <AccountNavigation active={active} mobile />
  </>;
}
