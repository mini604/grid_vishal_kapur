"use client";

import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { 
  ExitIcon, 
  PersonIcon, 
  GearIcon
} from "@radix-ui/react-icons";

export default function ProfileDropdown() {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger className="flex items-center gap-2 sm:gap-3 px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg hover:bg-gray-100 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-200">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="w-7 h-7 sm:w-8 sm:h-8 bg-gray-200 rounded-full flex items-center justify-center">
            <PersonIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-gray-600" />
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-xs sm:text-sm font-medium text-gray-700">Admin User</p>
            <p className="text-[10px] sm:text-xs text-gray-500">Administrator</p>
          </div>
        </div>
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          className="bg-white shadow-lg rounded-lg py-1 min-w-[160px] sm:min-w-[200px] border border-gray-200 animate-in fade-in-0 zoom-in-95"
          sideOffset={5}
          align="end"
        >
          <DropdownMenu.Item className="px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm text-gray-700 hover:bg-gray-100 cursor-pointer flex items-center gap-2 focus:outline-none">
            <PersonIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            <span>Profile</span>
          </DropdownMenu.Item>

          <DropdownMenu.Item className="px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm text-gray-700 hover:bg-gray-100 cursor-pointer flex items-center gap-2 focus:outline-none">
            <GearIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            <span>Settings</span>
          </DropdownMenu.Item>

          <DropdownMenu.Separator className="h-px bg-gray-200 my-1" />

          <DropdownMenu.Item className="px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm text-red-600 hover:bg-red-50 cursor-pointer flex items-center gap-2 focus:outline-none">
            <ExitIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            <span>Logout</span>
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}