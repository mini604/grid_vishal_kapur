"use client";

import { useEffect, useState, useCallback } from "react";
import { 
  Plus, 
  LayoutGrid, 
  FolderOpen, 
  Clock,
  TrendingUp,
  Sparkles,
  CalendarDays,
  ChevronRight,
  Menu,
  X,
  Layers,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight
} from "lucide-react";
import CollectionTable from "@/components/admin/CollectionTable";
import CollectionModal from "@/components/admin/CollectionModel";
import CollectionSearch from "@/components/admin/CollectionSearch";
import { API_ENDPOINTS } from "@/lib/api";
import * as Dialog from "@radix-ui/react-dialog";
import * as Tooltip from "@radix-ui/react-tooltip";

interface Collection {
  _id: string;
  name: string;
  imageUrl: string;
  createdAt: string;
  updatedAt?: string;
}

export default function CollectionsPage() {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [search, setSearch] = useState<string>("");
  const [selected, setSelected] = useState<Collection | null>(null);
  const [open, setOpen] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const fetchCollections = useCallback(async () => {
    setLoading(true);
    try {
      const url = search
        ? `${API_ENDPOINTS.collections}?search=${encodeURIComponent(search)}`
        : API_ENDPOINTS.collections;

      const res = await fetch(url);
      const data = await res.json();
      setCollections(data.data || []);
    } catch (error) {
      console.error("Failed to fetch collections:", error);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    fetchCollections();
  }, [fetchCollections]);

  // Simple stats
  const totalCollections = collections.length;
  const hasImages = collections.filter(c => c.imageUrl).length;
  const noImages = totalCollections - hasImages;
  const completionRate = totalCollections > 0 
    ? Math.round((hasImages / totalCollections) * 100)
    : 0;

  const lastCreated = collections.length > 0 
    ? new Date(Math.max(...collections.map(c => new Date(c.createdAt).getTime())))
    : null;

  const formatTimeAgo = (date: Date | null) => {
    if (!date) return 'No collections';
    
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 60) return `${diffMins} min${diffMins !== 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <Tooltip.Provider delayDuration={200}>
      <div className="min-h-screen bg-gray-50">
        {/* Mobile Menu Overlay */}
        {mobileMenuOpen && (
          <div 
            className="fixed inset-0 bg-black/20 z-40 md:hidden"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}

        {/* Header */}
        <div className="bg-white border-b border-gray-200 sticky top-0 z-30">
          <div className="px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center gap-3">
                {/* Mobile Menu Button */}
                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  {mobileMenuOpen ? (
                    <X className="w-5 h-5 text-gray-600" />
                  ) : (
                    <Menu className="w-5 h-5 text-gray-600" />
                  )}
                </button>

                {/* Logo */}
                <div className="p-2 bg-gray-900 rounded-lg">
                  <LayoutGrid className="w-5 h-5 text-white" />
                </div>
                
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-xl font-semibold text-gray-900">Collections</h1>
                    {totalCollections > 0 && (
                      <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs font-medium rounded-full">
                        {totalCollections}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-500 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    Manage your video content
                  </p>
                </div>
              </div>

              <Dialog.Root open={open} onOpenChange={setOpen}>
                <Dialog.Trigger asChild>
                  <button 
                  onClick={() => setSelected(null)}
                  className="inline-flex items-center justify-center gap-2 bg-gray-900 text-white px-5 py-2.5 rounded-lg hover:bg-gray-800 transition-colors text-sm font-medium w-full sm:w-auto">
                    <Plus className="w-4 h-4" />
                    New Collection
                  </button>
                </Dialog.Trigger>

                <CollectionModal
                  collection={selected}
                  onSuccess={() => {
                    fetchCollections();
                    setOpen(false);
                     setSelected(null);
                  }}
                />
              </Dialog.Root>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="px-4 sm:px-6 lg:px-8 py-6">
          {/* Simple Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4 mb-6">
            {/* Total Collections Card */}
            <div className="group bg-white rounded-xl p-5 border border-gray-200 hover:border-gray-300 hover:shadow-lg transition-all duration-200">
              <div className="flex items-start justify-between mb-3">
                <div className="p-2.5 bg-indigo-50 rounded-lg group-hover:bg-indigo-100 transition-colors">
                  <Layers className="w-5 h-5 text-indigo-600" />
                </div>
                <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                  Total
                </span>
              </div>
              <p className="text-2xl font-bold text-gray-900 mb-1">{totalCollections}</p>
              <p className="text-sm text-gray-500">Collections</p>
              {/* <div className="mt-3 h-1 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-600 rounded-full" style={{ width: '100%' }} />
              </div> */}
            </div>

          

           

            {/* Latest Activity Card */}
            <div className="group bg-white rounded-xl p-5 border border-gray-200 hover:border-purple-300 hover:shadow-lg transition-all duration-200">
              <div className="flex items-start justify-between mb-3">
                <div className="p-2.5 bg-purple-50 rounded-lg group-hover:bg-purple-100 transition-colors">
                  <Clock className="w-5 h-5 text-purple-600" />
                </div>
                {lastCreated && (
                  <div className="relative">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                  </div>
                )}
              </div>
              <p className="text-lg font-bold text-gray-900 mb-1 truncate">
                {lastCreated ? formatTimeAgo(lastCreated) : 'No activity'}
              </p>
              <p className="text-sm text-gray-500">Last collection</p>
              {lastCreated && (
                <p className="text-xs text-gray-400 mt-2">
                  {lastCreated.toLocaleDateString('en-US', { 
                    month: 'short', 
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              )}
            </div>
          </div>

          {/* Search Bar */}
          <div className="mb-6">
            <CollectionSearch onSearch={setSearch} />
          </div>

          {/* Table Section */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-16">
                <div className="w-12 h-12 border-3 border-gray-200 border-t-gray-900 rounded-full animate-spin" />
                <p className="text-sm text-gray-500 mt-4">Loading collections...</p>
              </div>
            ) : (
              <CollectionTable
                collections={collections}
                onEdit={(item: Collection) => {
                  setSelected(item);
                  setOpen(true);
                }}
                onDelete={fetchCollections}
              />
            )}
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {mobileMenuOpen && (
          <div className="fixed left-0 top-0 h-full w-64 bg-white shadow-xl z-50 md:hidden animate-in slide-in-from-left duration-300">
            <div className="p-6">
              <div className="flex items-center gap-3 mb-8">
                <div className="p-2 bg-gray-900 rounded-lg">
                  <LayoutGrid className="w-5 h-5 text-white" />
                </div>
                <span className="font-semibold text-gray-900">Menu</span>
              </div>
              
              <nav className="space-y-1">
                <a href="#" className="flex items-center gap-3 px-4 py-3 text-gray-700 bg-gray-50 rounded-lg">
                  <LayoutGrid className="w-4 h-4" />
                  <span className="text-sm font-medium">Collections</span>
                </a>
                <a href="#" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
                  <FolderOpen className="w-4 h-4" />
                  <span className="text-sm font-medium">Videos</span>
                </a>
                <a href="#" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
                  <BarChart3 className="w-4 h-4" />
                  <span className="text-sm font-medium">Analytics</span>
                </a>
              </nav>

              {/* Quick Stats in Menu */}
              <div className="absolute bottom-6 left-6 right-6">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500 mb-2">Quick Stats</p>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Total</span>
                      <span className="font-medium text-gray-900">{totalCollections}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">With Images</span>
                      <span className="font-medium text-emerald-600">{hasImages}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Completion</span>
                      <span className="font-medium text-indigo-600">{completionRate}%</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Tooltip.Provider>
  );
}