
import Link from "next/link";

const sections = [
  {
    title: "Corporate Pages",
    description: "Manage About, Facilities, Quality, Sustainability and other website pages.",
    href: "/admin/pages",
    mark: "PG",
  },
  {
    title: "Homepage Highlights",
    description: "Manage homepage banners, featured content and promotional sections.",
    href: "/admin/highlights",
    mark: "HP",
  },
  {
    title: "Products",
    description: "Manage product categories, descriptions, specifications and images.",
    href: "/admin/products",
    mark: "PR",
  },
  {
    title: "News & Media",
    description: "Publish company announcements, news articles and media updates.",
    href: "/admin/news",
    mark: "NW",
  },
  {
    title: "Media Library",
    description: "Organise images, documents and other uploaded assets.",
    href: "/admin/media",
    mark: "ML",
  },
  {
    title: "Enquiries",
    description: "Review and manage messages submitted through the contact page.",
    href: "/admin/enquiries",
    mark: "EN",
  },
  {
    title: "Site Settings",
    description: "Manage website details, SEO defaults and global configuration.",
    href: "/admin/settings",
    mark: "ST",
  },
  {
    title: "Admin Users",
    description: "Manage administrator accounts, roles and access.",
    href: "/admin/users",
    mark: "US",
  },
];

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-5 rounded-2xl bg-primary p-7 text-primary-foreground shadow-sm sm:flex-row sm:items-center sm:p-9">
        <div>
          <p className="mb-2 text-sm font-medium text-white/75">
            SIMAK CONTENT MANAGEMENT SYSTEM
          </p>

          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Dashboard Overview
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-white/80">
            Manage your corporate website, products, news and digital assets
            from one central workspace.
          </p>
        </div>

        <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-xl font-bold text-white">
          S
        </div>
      </section>

      <section>
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-foreground">
            Content Management
          </h2>
          <p className="mt-1 text-sm text-muted">
            Select a section to manage your website content.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {sections.map((section) => (
            <Link
              key={section.href}
              href={section.href}
              className="group rounded-xl border border-border bg-surface p-5 transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
            >
              <div className="mb-5 flex items-center justify-between">
                <span className="flex size-11 items-center justify-center rounded-xl bg-primary-light text-xs font-bold text-primary">
                  {section.mark}
                </span>

                <span className="text-lg text-muted transition group-hover:translate-x-1 group-hover:text-primary">
                  →
                </span>
              </div>

              <h3 className="font-semibold text-foreground">
                {section.title}
              </h3>

              <p className="mt-2 text-sm leading-6 text-muted">
                {section.description}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-border bg-surface p-6">
        <h2 className="font-semibold text-foreground">
          CMS Workspace
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          Your content management workspace is ready. As we implement each
          module, its publishing controls, content records and activity
          information will appear here.
        </p>
      </section>
    </div>
  );
}
