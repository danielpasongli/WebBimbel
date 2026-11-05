import { SiteFooter, SiteHeader } from "@/components/site-header";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#konten" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-xl focus:bg-white focus:p-2">Lewati ke konten</a>
      <SiteHeader />
      <main id="konten">{children}</main>
      <SiteFooter />
    </>
  );
}
