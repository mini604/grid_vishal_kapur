"use client";

import ProfileDropdown from "@/components/ui/ProfileDropdown";
import { HamburgerMenuIcon } from "@radix-ui/react-icons";
import { usePathname } from "next/navigation";

interface HeaderProps {
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
  isMobile: boolean;
}

export default function Header({ 
  collapsed, 
  setCollapsed,
  mobileMenuOpen,
  setMobileMenuOpen,
  isMobile 
}: HeaderProps) {
  const pathname = usePathname();
  
  const getPageTitle = () => {
    if (pathname === "/admin") return "Dashboard";
    const path = pathname.split("/").pop();
    return path ? path.charAt(0).toUpperCase() + path.slice(1) : "Dashboard";
  };

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 md:px-6 sticky top-0 z-10">
      <div className="flex items-center gap-3">
        {isMobile ? (
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors md:hidden"
            aria-label="Toggle menu"
          >
            <HamburgerMenuIcon className="h-5 w-5 text-gray-600" />
          </button>
        ) : (
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors hidden md:block"
            aria-label="Toggle sidebar"
          >
            <HamburgerMenuIcon className="h-5 w-5 text-gray-600" />
          </button>
        )}
        
        <h1 className="text-xl font-semibold text-gray-800">
          {getPageTitle()}
        </h1>
      </div>
      
      <div className="flex items-center gap-4">
        <ProfileDropdown />
      </div>
    </header>
  );
}