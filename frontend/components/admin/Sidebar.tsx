"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  DashboardIcon, 
  ContainerIcon, 
  VideoIcon,
  ChevronLeftIcon,
  ChevronRightIcon
} from "@radix-ui/react-icons";
import { useState, useEffect } from "react";

interface SidebarProps {
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
  isMobile: boolean;
}

const menuItems = [
  { name: "Dashboard", href: "/admin", icon: DashboardIcon },
  { name: "Collections", href: "/admin/collections", icon: ContainerIcon },
  // { name: "Videos", href: "/admin/videos", icon: VideoIcon },
];

export default function Sidebar({ 
  collapsed, 
  setCollapsed,
  mobileMenuOpen,
  setMobileMenuOpen,
  isMobile 
}: SidebarProps) {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLinkClick = () => {
    if (isMobile) {
      setMobileMenuOpen(false);
    }
  };

  if (!mounted) {
    return null;
  }

  // Desktop view
  if (!isMobile) {
    return (
      <aside className={`fixed left-0 top-0 h-screen bg-white border-r border-gray-200 transition-all duration-300 ${
        collapsed ? "w-20" : "w-64"
      }`}>
        <div className="flex flex-col h-full">
          {/* Logo Area */}
          <div className={`h-16 flex items-center ${collapsed ? "justify-center" : "justify-between px-4"} border-b border-gray-200`}>
            {collapsed ? (
              <div className="w-10 h-10 bg-gray-900 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">A</span>
              </div>
            ) : (
              <>
                <h1 className="text-xl font-bold text-gray-800">AdminPanel</h1>
                <button
                  onClick={() => setCollapsed(true)}
                  className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <ChevronLeftIcon className="h-4 w-4 text-gray-600" />
                </button>
              </>
            )}
            
            {collapsed && (
              <button
                onClick={() => setCollapsed(false)}
                className="absolute -right-2 top-6 bg-white border border-gray-200 rounded-full p-1 hover:bg-gray-50 shadow-sm"
              >
                <ChevronRightIcon className="h-3 w-3 text-gray-600" />
              </button>
            )}
          </div>

          {/* Navigation Menu */}
          <div className="flex-1 overflow-y-auto py-6 px-3">
            <nav className="space-y-1">
              {menuItems.map((item) => {
                const isActive = pathname === item.href;
                const Icon = item.icon;

                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`flex items-center px-3 py-2.5 rounded-lg transition-all duration-200 group relative ${
                      isActive
                        ? "bg-gray-900 text-white"
                        : "text-gray-700 hover:bg-gray-100"
                    }`}
                    title={collapsed ? item.name : undefined}
                  >
                    <Icon className={`h-5 w-5 flex-shrink-0 ${
                      collapsed ? "mx-auto" : "mr-3"
                    } ${
                      isActive ? "text-white" : "text-gray-500 group-hover:text-gray-700"
                    }`} />
                    {!collapsed && (
                      <span className="text-sm font-medium">{item.name}</span>
                    )}
                    
                    {collapsed && (
                      <span className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                        {item.name}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* User Profile */}
          <div className={`p-4 border-t border-gray-200 ${collapsed ? "text-center" : ""}`}>
            <div className={`flex items-center ${collapsed ? "justify-center" : "space-x-3"}`}>
              <div className="w-9 h-9 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-sm font-medium text-gray-600">A</span>
              </div>
              {!collapsed && (
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-700 truncate">Admin User</p>
                  <p className="text-xs text-gray-500 truncate">admin@example.com</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </aside>
    );
  }

  // Mobile view
  return (
    <aside className={`fixed left-0 top-0 h-screen w-64 bg-white border-r border-gray-200 z-30 transform transition-transform duration-300 ${
      mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
    }`}>
      <div className="flex flex-col h-full">
        {/* Mobile Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-gray-200">
          <h1 className="text-xl font-bold text-gray-800">AdminPanel</h1>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <ChevronLeftIcon className="h-5 w-5 text-gray-600" />
          </button>
        </div>

        {/* Mobile Navigation */}
        <div className="flex-1 overflow-y-auto py-6 px-3">
          <nav className="space-y-1">
            {menuItems.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={handleLinkClick}
                  className={`flex items-center px-3 py-3 rounded-lg transition-all duration-200 ${
                    isActive
                      ? "bg-gray-900 text-white"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <Icon className={`h-5 w-5 mr-3 ${
                    isActive ? "text-white" : "text-gray-500"
                  }`} />
                  <span className="text-sm font-medium">{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Mobile User Profile */}
        <div className="p-4 border-t border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
              <span className="text-sm font-medium text-gray-600">A</span>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-700">Admin User</p>
              <p className="text-xs text-gray-500">admin@example.com</p>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}