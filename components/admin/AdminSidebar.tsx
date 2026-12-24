"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  BarChart3,
  BookOpen,
  Boxes,
  Building2,
  Calculator,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  ClipboardCheck,
  FileCheck,
  Gift,
  LayoutDashboard,
  Loader2,
  MessageCircle,
  Monitor,
  Package,
  PackageCheck,
  PanelLeftClose,
  PanelLeftOpen,
  PlusSquare,
  Receipt,
  Search,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Sliders,
  Smartphone,
  Star,
  Store,
  Tag,
  TrendingUp,
  Users,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { authService } from "@/services/auth.service";

type NavItem = {
  name: string;
  href: string;
  icon: LucideIcon;
  menuKey: string;
  roleRequired?: string;
  restrictedTo?: string[];
};

type NavGroup = {
  title: string;
  items: NavItem[];
};

type AdminSidebarProps = {
  isOpen: boolean;
  setIsOpen: (value: boolean) => void;
  isCollapsed: boolean;
  setIsCollapsed: (value: boolean) => void;
};

type SidebarUser = {
  roles?: string[];
  role?: string;
  taskGroup?: string;
  systemRole?: {
    name?: string;
    permissions?: Array<{
      menuKey: string;
      canView?: boolean;
    }>;
  };
};

export const NAV_GROUPS: NavGroup[] = [
  {
    title: "Overview",
    items: [
      {
        name: "Dashboard",
        href: "/admin",
        icon: LayoutDashboard,
        menuKey: "dashboard",
      },
      {
        name: "Merchants (Approval)",
        href: "/admin/merchants",
        icon: Store,
        menuKey: "merchants",
        roleRequired: "ADMIN",
      },
      {
        name: "Merchant Finance",
        href: "/admin/merchant-finance",
        icon: Receipt,
        menuKey: "merchant_finance",
      },
      {
        name: "Merchant Team",
        href: "/admin/merchant-team",
        icon: Users,
        menuKey: "merchant_team",
      },
    ],
  },

  {
    title: "Approve Tasks",
    items: [
      {
        name: "Order Tasks",
        href: "/admin/orders/tasks",
        icon: ClipboardCheck,
        menuKey: "order_tasks",
      },
      {
        name: "Purchase Tasks",
        href: "/admin/purchases/tasks",
        icon: FileCheck,
        menuKey: "purchase_tasks",
      },
      {
        name: "Good Received Tasks",
        href: "/admin/receipts/tasks",
        icon: PackageCheck,
        menuKey: "receipt_tasks",
      },
    ],
  },

  {
    title: "Sales & Products",
    items: [
      {
        name: "All Orders",
        href: "/admin/orders",
        icon: ShoppingCart,
        menuKey: "orders",
      },
      {
        name: "All Products",
        href: "/admin/products",
        icon: Package,
        menuKey: "products",
      },
      {
        name: "Digital Products",
        href: "/admin/products/digital",
        icon: Zap,
        menuKey: "digital_products",
      },
      {
        name: "Categories",
        href: "/admin/categories",
        icon: Tag,
        menuKey: "categories",
      },
      {
        name: "Brands",
        href: "/admin/brands",
        icon: Award,
        menuKey: "brands",
      },
      {
        name: "Inventory & Stock",
        href: "/admin/stock",
        icon: Boxes,
        menuKey: "stock",
      },
      {
        name: "Product Reviews",
        href: "/admin/reviews",
        icon: Star,
        menuKey: "reviews",
      },
    ],
  },

  {
    title: "Manajemen Harga & HPP",
    items: [
      {
        name: "Master Biaya",
        href: "/admin/pricing/costs",
        icon: Receipt,
        menuKey: "pricing_costs",
      },
      {
        name: "Kalkulasi Harga",
        href: "/admin/pricing/calculator",
        icon: Calculator,
        menuKey: "pricing_calculator",
      },
      {
        name: "Analisis Keuntungan",
        href: "/admin/pricing/analytics",
        icon: TrendingUp,
        menuKey: "pricing_analytics",
      },
      {
        name: "Pengaturan Harga",
        href: "/admin/pricing/settings",
        icon: Sliders,
        menuKey: "pricing_settings",
      },
    ],
  },

  {
    title: "Ecommerce & Toko Online",
    items: [
      {
        name: "TikTok Shop",
        href: "/admin/integrations/tiktok",
        icon: Store,
        menuKey: "tiktok_shop",
      },
      {
        name: "Shopee Integration",
        href: "/admin/integrations/shopee",
        icon: ShoppingBag,
        menuKey: "shopee",
      },
      {
        name: "Digiflazz PPOB",
        href: "/admin/integrations/digiflazz",
        icon: Smartphone,
        menuKey: "digiflazz",
      },
    ],
  },

  {
    title: "Procurement & Supply",
    items: [
      {
        name: "Suppliers",
        href: "/admin/suppliers",
        icon: Store,
        menuKey: "suppliers",
      },
      {
        name: "Purchase Orders",
        href: "/admin/purchases",
        icon: ShoppingBag,
        menuKey: "purchases",
      },
      {
        name: "Goods Receipts",
        href: "/admin/receipts",
        icon: PackageCheck,
        menuKey: "receipts",
      },
    ],
  },

  {
    title: "Pusat Chat & CS",
    items: [
      {
        name: "Customer Chat",
        href: "/admin/support",
        icon: MessageCircle,
        menuKey: "support",
      },
      {
        name: "TikTok Chat",
        href: "/admin/chat/tiktok",
        icon: Store,
        menuKey: "tiktok_chat",
      },
      {
        name: "Shopee Chat",
        href: "/admin/chat/shopee",
        icon: ShoppingBag,
        menuKey: "shopee_chat",
      },
    ],
  },

  {
    title: "Users & Customers",
    items: [
      {
        name: "All Users",
        href: "/admin/users",
        icon: Users,
        menuKey: "users",
        roleRequired: "ROLE_ADMIN",
      },
      {
        name: "Role & Access",
        href: "/admin/roles",
        icon: ShieldCheck,
        menuKey: "roles",
        roleRequired: "ROLE_ADMIN",
      },
      {
        name: "Customers Only",
        href: "/admin/customers",
        icon: Users,
        menuKey: "customers",
      },
    ],
  },

  {
    title: "Content Management",
    items: [
      {
        name: "Post & Schedule",
        href: "/admin/social/posts",
        icon: PlusSquare,
        menuKey: "social_post",
      },
      {
        name: "Buat Status / Story",
        href: "/admin/social/status",
        icon: Zap,
        menuKey: "social_status",
      },
      {
        name: "Komentar",
        href: "/admin/social/comments",
        icon: MessageCircle,
        menuKey: "social_comments",
      },
      {
        name: "Feed & Status",
        href: "/admin/social/feed",
        icon: BarChart3,
        menuKey: "social_feed",
      },
      {
        name: "Website Content",
        href: "/admin/content/web",
        icon: Monitor,
        menuKey: "content_web",
      },
      {
        name: "Mobile App Content",
        href: "/admin/content/mobile",
        icon: Smartphone,
        menuKey: "content_mobile",
      },
      {
        name: "SEO Settings",
        href: "/admin/content/seo",
        icon: Search,
        menuKey: "seo",
      },
    ],
  },

  {
    title: "Marketing & Promo",
    items: [
      {
        name: "Vouchers & Discounts",
        href: "/admin/vouchers",
        icon: Gift,
        menuKey: "vouchers",
      },
      {
        name: "News & Articles",
        href: "/admin/news",
        icon: BookOpen,
        menuKey: "news",
      },
      {
        name: "FAQ Management",
        href: "/admin/support/faq",
        icon: CircleHelp,
        menuKey: "faq",
      },
      {
        name: "Help Center",
        href: "/admin/support/help",
        icon: BookOpen,
        menuKey: "help",
      },
      {
        name: "Privacy Policy",
        href: "/admin/support/privacy",
        icon: ShieldCheck,
        menuKey: "privacy",
      },
    ],
  },

  {
    title: "Artificial Intelligence (AI)",
    items: [
      {
        name: "AI Training",
        href: "/admin/ai-training",
        icon: MessageCircle,
        menuKey: "ai_training",
        roleRequired: "ADMIN",
      },
    ],
  },
  {
    title: "Analytics & Settings",
    items: [
      {
        name: "Integration",
        href: "/admin/settings",
        icon: Sliders,
        menuKey: "settings",
      },
      {
        name: "Organization Config",
        href: "/admin/settings/organization",
        icon: Building2,
        menuKey: "organization",
      },
      {
        name: "Version Apps",
        href: "/admin/settings/mobile",
        icon: Smartphone,
        menuKey: "mobile_settings",
      },
    ],
  },
];

const MERCHANT_ALLOWED_KEYS = new Set([
  "dashboard",
  "orders",
  "products",
  "purchase_orders",
  "goods_receipts",
  "stock_transactions",
  "suppliers",
  "merchant_finance",
  "merchant_team",
  "profile",
]);

const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((group) => group.items);

function canViewItem(item: NavItem, user: SidebarUser | null): boolean {
  const roles = user?.roles ?? [];
  const taskGroup = user?.taskGroup ?? "";

  const isAdmin =
    roles.includes("ROLE_ADMIN") ||
    roles.includes("ADMIN") ||
    user?.role === "ADMIN" ||
    user?.role === "ROLE_ADMIN" ||
    user?.systemRole?.name === "ADMIN";

  const isMerchant = user?.role === "MERCHANT" || user?.systemRole?.name === "MERCHANT";

  // Preserve the existing role and dynamic-permission precedence.
  if (isAdmin) return true;
  if (isMerchant) return MERCHANT_ALLOWED_KEYS.has(item.menuKey);

  const permission = user?.systemRole?.permissions?.find((entry) => entry.menuKey === item.menuKey);

  if (permission) return !!permission.canView;

  if (item.roleRequired) {
    const required = item.roleRequired;
    const requiredClean = required.replace("ROLE_", "");

    if (!roles.includes(required) && !roles.includes(requiredClean)) {
      return false;
    }
  }

  if (item.restrictedTo && !item.restrictedTo.includes(taskGroup)) {
    return false;
  }

  return true;
}

function getActiveHref(pathname: string): string | undefined {
  return ALL_NAV_ITEMS.reduce<string | undefined>((best, item) => {
    const matches =
      pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href + "/"));

    return matches && (!best || item.href.length > best.length) ? item.href : best;
  }, undefined);
}

export default function AdminSidebar({
  isOpen,
  setIsOpen,
  isCollapsed,
  setIsCollapsed,
}: AdminSidebarProps) {
  const pathname = usePathname() ?? "";
  const [user, setUser] = useState<SidebarUser | null>(null);
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({ Overview: true });

  // Keep the sidebar synchronized with the existing authentication service.
  useEffect(() => {
    const syncUser = () => {
      setUser(authService.getUser() as SidebarUser | null);
    };

    syncUser();
    window.addEventListener("auth-change", syncUser);

    return () => window.removeEventListener("auth-change", syncUser);
  }, []);

  const visibleGroups = useMemo(
    () =>
      NAV_GROUPS.map((group) => ({
        ...group,
        items: group.items.filter((item) => canViewItem(item, user)),
      })).filter((group) => group.items.length > 0),
    [user],
  );

  const activeHref = getActiveHref(pathname);

  const activeGroup = visibleGroups.find((group) =>
    group.items.some((item) => item.href === activeHref),
  )?.title;

  // Automatically reveal the current page's group on navigation.
  useEffect(() => {
    setPendingHref(null);

    if (activeGroup) {
      setExpandedGroups((previous) =>
        previous[activeGroup] ? previous : { ...previous, [activeGroup]: true },
      );
    }
  }, [pathname, activeGroup]);

  function toggleGroup(title: string) {
    setExpandedGroups((previous) => ({
      ...previous,
      [title]: !previous[title],
    }));
  }

  return (
    <>
      {/* Mobile backdrop */}
      <button
        type="button"
        aria-label="Close sidebar"
        aria-hidden={!isOpen}
        tabIndex={isOpen ? 0 : -1}
        onClick={() => setIsOpen(false)}
        className={cn(
          "fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-[2px]",
          "transition-opacity duration-200 lg:hidden",
          isOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
        )}
      />

      <aside
        aria-label="Admin sidebar"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex h-dvh w-[270px] shrink-0 flex-col",
          "border-r border-slate-200/80 bg-white text-slate-700",
          "dark:border-white/10 dark:bg-slate-950 dark:text-slate-300",
          "transition-[width,transform] duration-200 ease-out",
          "lg:sticky lg:top-0 lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full",
          isCollapsed ? "lg:w-[68px]" : "lg:w-[252px]",
        )}
      >
        {/* Logo and mobile close */}
        <header
          className={cn(
            "flex h-16 shrink-0 items-center justify-between gap-2",
            "border-b border-slate-100 px-4 dark:border-white/10",
            isCollapsed && "lg:justify-center lg:px-2",
          )}
        >
          <Link
            href="/admin"
            aria-label="Zelixa dashboard"
            onClick={() => setIsOpen(false)}
            className="flex min-w-0 flex-1 items-center"
          >
            <img
              src="/logo.png"
              alt="Zelixa Logo"
              className={cn(
                "h-9 w-auto max-w-[160px] object-contain",
                isCollapsed && "lg:mx-auto lg:h-9 lg:w-9",
              )}
            />
          </Link>

          <button
            type="button"
            aria-label="Close sidebar"
            onClick={() => setIsOpen(false)}
            className={cn(
              "grid h-8 w-8 shrink-0 place-items-center rounded-lg",
              "text-slate-500 transition-colors hover:bg-slate-100",
              "hover:text-slate-900 dark:hover:bg-white/10 dark:hover:text-white",
              "lg:hidden",
            )}
          >
            <X size={18} />
          </button>
        </header>

        {/* Scrollable navigation */}
        <nav
          aria-label="Admin navigation"
          className={cn(
            "min-h-0 flex-1 overflow-y-auto overscroll-contain py-3",
            "px-2.5 [scrollbar-width:thin]",
            isCollapsed && "lg:px-2",
          )}
        >
          {visibleGroups.map((group, groupIndex) => {
            const isExpanded = expandedGroups[group.title] ?? false;
            const containsActive = group.items.some((item) => item.href === activeHref);
            const groupId = `sidebar-group-${groupIndex}`;

            return (
              <section
                key={group.title}
                className={cn(
                  groupIndex > 0 && "mt-3",
                  isCollapsed &&
                    groupIndex > 0 &&
                    "lg:mt-2 lg:border-t lg:border-slate-100 lg:pt-2 lg:dark:border-white/10",
                )}
              >
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  aria-controls={groupId}
                  onClick={() => toggleGroup(group.title)}
                  className={cn(
                    "mb-1 flex min-h-8 w-full items-center justify-between gap-2",
                    "rounded-md px-2 py-1 text-left text-[11px] font-semibold",
                    "tracking-wide text-slate-500 transition-colors",
                    "hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100",
                    containsActive && "text-pink-600 dark:text-pink-400",
                    isCollapsed && "lg:hidden",
                  )}
                >
                  <span className="truncate">{group.title}</span>

                  <ChevronDown
                    size={13}
                    className={cn(
                      "shrink-0 transition-transform duration-200",
                      !isExpanded && "-rotate-90",
                    )}
                  />
                </button>

                <div
                  id={groupId}
                  className={cn("space-y-0.5", !isExpanded && "hidden", isCollapsed && "lg:block")}
                >
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeHref === item.href;
                    const isPending = pendingHref === item.href;

                    return (
                      <Link
                        key={item.menuKey}
                        href={item.href}
                        prefetch
                        title={item.name}
                        aria-current={isActive ? "page" : undefined}
                        onClick={(event) => {
                          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
                            return;
                          }

                          if (pathname !== item.href) {
                            setPendingHref(item.href);
                          }

                          if (window.innerWidth < 1024) {
                            setIsOpen(false);
                          }
                        }}
                        className={cn(
                          "group relative flex min-h-10 items-center gap-2.5",
                          "rounded-lg px-2.5 py-2 text-[13px] transition-colors",
                          "outline-none focus-visible:ring-2 focus-visible:ring-pink-500/50",
                          isActive
                            ? "bg-pink-50 font-semibold text-pink-700 dark:bg-pink-500/15 dark:text-pink-300"
                            : "font-medium text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white",
                          isCollapsed && "lg:h-10 lg:justify-center lg:px-0",
                        )}
                      >
                        {isActive && (
                          <span
                            aria-hidden="true"
                            className="absolute left-0 h-5 w-[3px] rounded-r-full bg-pink-500"
                          />
                        )}

                        {isPending ? (
                          <Loader2 size={18} className="shrink-0 animate-spin text-pink-500" />
                        ) : (
                          <Icon
                            size={18}
                            strokeWidth={isActive ? 2.1 : 1.8}
                            className={cn(
                              "shrink-0 transition-colors",
                              isActive
                                ? "text-pink-600 dark:text-pink-300"
                                : "text-slate-500 group-hover:text-slate-900 dark:text-slate-400 dark:group-hover:text-slate-100",
                            )}
                          />
                        )}

                        <span className={cn("min-w-0 flex-1 truncate", isCollapsed && "lg:hidden")}>
                          {item.name}
                        </span>

                        {isActive && (
                          <ChevronRight
                            size={13}
                            className={cn("shrink-0 text-pink-500/80", isCollapsed && "lg:hidden")}
                          />
                        )}
                      </Link>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </nav>

        {/* Desktop collapse control */}
        <footer className="hidden shrink-0 border-t border-slate-100 p-2.5 dark:border-white/10 lg:block">
          <button
            type="button"
            onClick={() => setIsCollapsed(!isCollapsed)}
            title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={cn(
              "flex h-10 w-full items-center gap-2.5 rounded-lg px-2.5",
              "text-[13px] font-medium text-slate-500 transition-colors",
              "hover:bg-slate-100 hover:text-slate-900",
              "dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-white",
              isCollapsed && "justify-center px-0",
            )}
          >
            {isCollapsed ? (
              <PanelLeftOpen size={18} strokeWidth={1.8} />
            ) : (
              <>
                <PanelLeftClose size={18} strokeWidth={1.8} />
                <span>Collapse sidebar</span>
              </>
            )}
          </button>
        </footer>
      </aside>
    </>
  );
}
