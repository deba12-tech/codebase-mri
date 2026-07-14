"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSupabase } from "@/providers/supabase-provider";
import { useTheme } from "next-themes";
import { SearchDialog } from "@/components/search-dialog";
import { Button } from "@/components/ui/button";
import { useNotifications } from "@/hooks/use-notifications";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  Home,
  FolderGit,
  Cpu,
  GitMerge,
  Layers,
  BookOpen,
  AlertTriangle,
  Sliders,
  FileText,
  Settings,
  Menu,
  Bell,
  Sun,
  Moon,
  Search,
  ChevronDown,
  LogOut,
  User as UserIcon,
  X,
  Trash2,
} from "lucide-react";

interface SidebarItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const sidebarItems: SidebarItem[] = [
  { name: "Dashboard", href: "/dashboard", icon: Home },
  { name: "Repositories", href: "/dashboard/repositories", icon: FolderGit },
  { name: "Codebase Analysis", href: "/dashboard/analysis", icon: Cpu },
  { name: "Dependency Graph", href: "/dashboard/graph", icon: GitMerge },
  { name: "Architecture Layout", href: "/dashboard/architecture", icon: Layers },
  { name: "Learning Roadmap", href: "/dashboard/learning", icon: BookOpen },
  { name: "Technical Debt", href: "/dashboard/debt", icon: AlertTriangle },
  { name: "Impact Simulator", href: "/dashboard/simulator", icon: Sliders },
  { name: "Reports", href: "/dashboard/reports", icon: FileText },
  { name: "Settings", href: "/dashboard/settings", icon: Settings },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user, signOut } = useSupabase();
  const { theme, setTheme } = useTheme();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  
  const {
    notifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAll,
  } = useNotifications();

  const unreadCount = notifications.filter((n) => !n.read).length;

  const timeAgo = (timestamp: number) => {
    const diff = Date.now() - timestamp;
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    return new Date(timestamp).toLocaleDateString();
  };

  // Sync mounted state to avoid hydration issues with themes
  useEffect(() => {
    setMounted(true);
  }, []);

  // Listen for Cmd+K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Close mobile sidebar on route change
  useEffect(() => {
    setIsMobileOpen(false);
  }, [pathname]);

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  const getBreadcrumbs = () => {
    const segments = pathname.split("/").filter(Boolean);
    return segments.map((segment, idx) => {
      const href = "/" + segments.slice(0, idx + 1).join("/");
      const name = segment.charAt(0).toUpperCase() + segment.slice(1);
      const isLast = idx === segments.length - 1;
      return { href, name, isLast };
    });
  };

  const currentItem = sidebarItems.find((item) => item.href === pathname);
  const pageTitle = currentItem ? currentItem.name : "Platform";

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-neutral-950 text-white select-none">
      {/* Brand Header */}
      <div className="flex items-center gap-2.5 px-6 h-16 border-b border-neutral-900">
        <div className="flex size-7 items-center justify-center rounded-lg bg-white text-neutral-950 font-bold text-sm shadow-md">
          M
        </div>
        <div>
          <span className="font-semibold text-sm tracking-tight text-white block">
            Codebase MRI
          </span>
          <span className="text-[10px] text-zinc-500 font-mono -mt-0.5 block">
            v1.0.0-alpha
          </span>
        </div>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 overflow-y-auto px-4 py-6 flex flex-col gap-1">
        {sidebarItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                isActive
                  ? "bg-neutral-800/80 text-white shadow-sm border border-neutral-700/50"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-neutral-900/30"
              }`}
            >
              <Icon className={`size-4 ${isActive ? "text-white" : "text-zinc-500"}`} />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* User Section (Footer) */}
      <div className="p-4 border-t border-neutral-900">
        <DropdownMenu>
          <DropdownMenuTrigger className="w-full flex items-center justify-between p-2 rounded-xl bg-neutral-900/40 hover:bg-neutral-900/80 transition-all border border-neutral-800/60 text-left cursor-pointer">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <Avatar className="size-6 border border-neutral-800">
                <AvatarFallback className="bg-neutral-800 text-white text-[10px] font-semibold uppercase">
                  {user?.email?.slice(0, 2) ?? "US"}
                </AvatarFallback>
              </Avatar>
              <div className="overflow-hidden">
                <p className="text-xs font-medium text-white truncate">
                  {user?.email ?? "User Account"}
                </p>
                <p className="text-[9px] text-zinc-500 truncate mt-0.5">
                  Premium Tier
                </p>
              </div>
            </div>
            <ChevronDown className="size-3.5 text-zinc-500 shrink-0 ml-1" />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-56 glass-panel border border-white/10 bg-neutral-950/95 text-white"
          >
            <DropdownMenuLabel className="text-zinc-500 text-[10px] uppercase tracking-wider font-mono">
              My Workspace
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-neutral-800" />
            <DropdownMenuGroup>
              <DropdownMenuItem
                render={<Link href="/dashboard/settings" />}
                className="flex items-center gap-2.5 text-xs text-zinc-300 focus:bg-neutral-900 focus:text-white cursor-pointer"
              >
                <UserIcon className="size-4 text-zinc-500" />
                <span>Profile Settings</span>
              </DropdownMenuItem>
              <DropdownMenuItem
                render={<Link href="/dashboard/settings" />}
                className="flex items-center gap-2.5 text-xs text-zinc-300 focus:bg-neutral-900 focus:text-white cursor-pointer"
              >
                <Settings className="size-4 text-zinc-500" />
                <span>Global Config</span>
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator className="bg-neutral-800" />
            <DropdownMenuItem
              onClick={signOut}
              className="flex items-center gap-2.5 text-xs text-red-400 focus:bg-red-950/40 focus:text-red-300 cursor-pointer"
            >
              <LogOut className="size-4" />
              <span>Log out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background text-foreground transition-colors duration-200">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 border-r border-neutral-200 dark:border-neutral-900 shrink-0 h-screen sticky top-0 bg-neutral-50 dark:bg-neutral-950">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer Navigation */}
      <Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
        <SheetContent side="left" className="p-0 border-r border-neutral-200 dark:border-neutral-900 bg-neutral-50 dark:bg-neutral-950 w-64 text-foreground">
          <SheetTitle className="sr-only">Mobile Navigation Drawer</SheetTitle>
          {renderSidebarContent()}
        </SheetContent>
      </Sheet>

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="h-16 border-b border-neutral-200 dark:border-neutral-900 flex items-center justify-between px-4 lg:px-6 sticky top-0 z-30 bg-background/60 backdrop-blur-md">
          <div className="flex items-center gap-3">
            {/* Mobile Sidebar Toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMobileOpen(true)}
              className="lg:hidden hover:bg-neutral-100 dark:hover:bg-neutral-900/60 rounded-md p-1 size-8 shrink-0 text-zinc-400 hover:text-white"
            >
              <Menu className="size-5" />
            </Button>

            {/* Dynamic Breadcrumbs */}
            <Breadcrumb className="hidden sm:inline-block select-none">
              <BreadcrumbList>
                {getBreadcrumbs().map((bc, idx) => (
                  <React.Fragment key={bc.href}>
                    {idx > 0 && <BreadcrumbSeparator className="text-zinc-650" />}
                    <BreadcrumbItem>
                      {bc.isLast ? (
                        <BreadcrumbPage className="text-foreground text-xs font-semibold">
                          {pageTitle}
                        </BreadcrumbPage>
                      ) : (
                        <BreadcrumbLink
                          render={
                            <Link href={bc.href} className="text-zinc-500 hover:text-zinc-300 text-xs">
                              {bc.name}
                            </Link>
                          }
                        />
                      )}
                    </BreadcrumbItem>
                  </React.Fragment>
                ))}
              </BreadcrumbList>
            </Breadcrumb>
          </div>

          {/* Interactive controls */}
          <div className="flex items-center gap-3">
            {/* Search Input Trigger */}
            <button
              onClick={() => setIsSearchOpen(true)}
              className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-neutral-50 dark:bg-neutral-950 hover:bg-neutral-100 dark:hover:bg-neutral-900/60 border border-neutral-200 dark:border-neutral-850 transition-all text-left text-zinc-500 hover:text-zinc-400 text-xs w-[180px] md:w-[240px] select-none"
            >
              <Search className="size-3.5 shrink-0" />
              <span className="flex-1">Search...</span>
              <kbd className="hidden md:inline-block bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded px-1 text-[9px] font-mono text-zinc-450 dark:text-zinc-400">
                ⌘K
              </kbd>
            </button>

            {/* Notifications tray */}
            <DropdownMenu>
              <DropdownMenuTrigger className="inline-flex items-center justify-center hover:bg-neutral-100 dark:hover:bg-neutral-900/60 text-zinc-500 dark:text-zinc-400 hover:text-foreground rounded-lg size-8 relative cursor-pointer border-0 p-0 focus:outline-none">
                <Bell className="size-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-blue-500 animate-pulse"></span>
                )}
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-80 glass-panel border border-neutral-200 dark:border-white/10 bg-white/95 dark:bg-neutral-950/95 text-foreground"
              >
                <DropdownMenuLabel className="flex justify-between items-center text-xs pb-2 border-b border-neutral-200 dark:border-neutral-900 text-zinc-550 dark:text-zinc-400 font-medium">
                  <span className="flex items-center gap-1.5">
                    <span>Notifications</span>
                    {unreadCount > 0 && (
                      <span className="px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-500 dark:text-blue-400 text-[9px] font-mono font-bold">
                        {unreadCount} new
                      </span>
                    )}
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={markAllAsRead}
                      className="text-[10px] text-blue-500 dark:text-blue-400 hover:underline font-normal border-0 bg-transparent p-0 cursor-pointer"
                    >
                      Mark all read
                    </button>
                    {notifications.length > 0 && (
                      <button
                        onClick={clearAll}
                        className="text-[10px] text-zinc-400 hover:text-red-500 hover:underline font-normal border-0 bg-transparent p-0 cursor-pointer flex items-center gap-0.5"
                      >
                        <Trash2 className="size-3" />
                        Clear
                      </button>
                    )}
                  </div>
                </DropdownMenuLabel>
                <div className="py-1 max-h-72 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="p-4 text-center text-xs text-zinc-550 font-mono">
                      No notifications available.
                    </div>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        onClick={() => markAsRead(n.id)}
                        className={`p-3 border-b border-neutral-100 dark:border-neutral-900/60 hover:bg-neutral-50 dark:hover:bg-neutral-900/30 transition-all cursor-pointer flex gap-2 justify-between items-start relative group ${
                          !n.read ? "bg-blue-500/5 dark:bg-blue-500/[0.02]" : ""
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            {!n.read && (
                              <span className="size-1.5 rounded-full bg-blue-500 shrink-0"></span>
                            )}
                            <p className="text-xs font-semibold text-foreground truncate">
                              {n.title}
                            </p>
                          </div>
                          <p className="text-[10px] text-zinc-500 dark:text-zinc-450 mt-0.5 line-clamp-2">
                            {n.message}
                          </p>
                          <p className="text-[9px] text-zinc-450 dark:text-zinc-550 mt-1 font-mono">
                            {timeAgo(n.timestamp)}
                          </p>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteNotification(n.id);
                          }}
                          className="p-1 rounded text-zinc-400 hover:text-foreground opacity-0 group-hover:opacity-100 hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-all border-0 bg-transparent cursor-pointer"
                        >
                          <X className="size-3" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Theme switcher */}
            {mounted && (
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleTheme}
                className="hover:bg-neutral-100 dark:hover:bg-neutral-900/60 text-zinc-500 dark:text-zinc-400 hover:text-foreground rounded-lg size-8"
              >
                {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
              </Button>
            )}
          </div>
        </header>

        {/* Dynamic children render */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6 bg-background relative transition-colors duration-200">
          {children}
        </main>
      </div>

      {/* Global Command palette dialog */}
      <SearchDialog isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </div>
  );
}
