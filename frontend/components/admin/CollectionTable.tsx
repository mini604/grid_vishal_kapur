"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import * as AlertDialog from "@radix-ui/react-alert-dialog";
import * as Tooltip from "@radix-ui/react-tooltip";
import { 
  Eye, 
  Edit, 
  Trash2, 
  MoreVertical,
  Copy,
  Calendar,
  Clock,
  Image as ImageIcon,
  FolderOpen,
  Hash,
  Tag,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Star,
  Download,
  Share2,
  Grid,
  List,
  AlertCircle,
  Upload
} from "lucide-react";
import { API_ENDPOINTS } from "@/lib/api";

interface Collection {
  _id: string;
  name: string;
  imageUrl: string;
  createdAt: string;
}

interface CollectionTableProps {
  collections: Collection[];
  onEdit: (collection: Collection) => void;
  onDelete: () => void;
}

export default function CollectionTable({ 
  collections = [], 
  onEdit, 
  onDelete 
}: CollectionTableProps) {
  const router = useRouter();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [hoveredRow, setHoveredRow] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [showMobileMenu, setShowMobileMenu] = useState<string | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
      setRowsPerPage(window.innerWidth < 640 ? 5 : 10);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Reset to first page when collections change
  useEffect(() => {
    setCurrentPage(1);
  }, [collections.length]);

  const totalItems = collections?.length || 0;
  const totalPages = Math.ceil(totalItems / rowsPerPage) || 1;
  const startIndex = (currentPage - 1) * rowsPerPage;
  const endIndex = startIndex + rowsPerPage;
  const currentItems = collections?.slice(startIndex, endIndex) || [];

  const handleCopyId = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDelete = async (id: string) => {
    setDeleteLoading(true);
    setDeleteError(null);
    
    try {
      console.log("Attempting to delete collection:", id);
      
      // Construct the URL properly
      const baseUrl = API_ENDPOINTS.collections.endsWith('/') 
        ? API_ENDPOINTS.collections.slice(0, -1) 
        : API_ENDPOINTS.collections;
      
      const url = `${baseUrl}/${id}`;
      console.log("Delete URL:", url);
      
      const response = await fetch(url, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
      });

      console.log("Response status:", response.status);

      // Handle different response statuses
      if (response.status === 200 || response.status === 201) {
        const data = await response.json();
        console.log("Delete successful:", data);
        onDelete();
        
        // Adjust pagination if needed
        if (currentItems.length === 1 && currentPage > 1) {
          setCurrentPage(currentPage - 1);
        }
      } 
      else if (response.status === 204) {
        // No content but successful
        console.log("Delete successful (no content)");
        onDelete();
        
        if (currentItems.length === 1 && currentPage > 1) {
          setCurrentPage(currentPage - 1);
        }
      }
      else {
        // Try to get error message
        let errorMessage = `Failed to delete (Status: ${response.status})`;
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorData.error || errorMessage;
        } catch {
          try {
            const errorText = await response.text();
            if (errorText) errorMessage = errorText;
          } catch {}
        }
        throw new Error(errorMessage);
      }
    } catch (error) {
      console.error("Delete error:", error);
      setDeleteError(error instanceof Error ? error.message : "Failed to delete collection");
      
      // Show error to user
      alert(error instanceof Error ? error.message : "Failed to delete collection. Please try again.");
    } finally {
      setDeleteLoading(false);
      setDeleteId(null);
      setShowMobileMenu(null);
    }
  };

  const goToPage = (page: number) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
  };

  const getPageNumbers = (): (number | string)[] => {
    if (isMobile) {
      // Show fewer page numbers on mobile
      const pages: (number | string)[] = [];
      if (totalPages <= 5) {
        for (let i = 1; i <= totalPages; i++) pages.push(i);
      } else {
        if (currentPage <= 3) {
          pages.push(1, 2, 3, 4, '...', totalPages);
        } else if (currentPage >= totalPages - 2) {
          pages.push(1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
        } else {
          pages.push(1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages);
        }
      }
      return pages;
    }

    const delta = 2;
    const range: number[] = [];
    const rangeWithDots: (number | string)[] = [];
    let l: number | undefined;

    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || (i >= currentPage - delta && i <= currentPage + delta)) {
        range.push(i);
      }
    }

    range.forEach((i) => {
      if (l) {
        if (i - l === 2) {
          rangeWithDots.push(l + 1);
        } else if (i - l !== 1) {
          rangeWithDots.push('...');
        }
      }
      rangeWithDots.push(i);
      l = i;
    });

    return rangeWithDots;
  };

  if (!collections || collections.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 sm:py-24 px-4">
        <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl flex items-center justify-center mb-4 border border-indigo-100 shadow-inner">
          <FolderOpen className="w-8 h-8 sm:w-10 sm:h-10 text-indigo-400" />
        </div>
        <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2 text-center">No collections yet</h3>
        <p className="text-xs sm:text-sm text-gray-500 text-center max-w-md mb-6 px-4">
          Create your first collection to start organizing your videos and manage your content effectively.
        </p>
        <button 
          onClick={() => document.querySelector('[data-new-collection]')?.dispatchEvent(new MouseEvent('click', { bubbles: true }))}
          className="px-4 sm:px-5 py-2 sm:py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs sm:text-sm font-medium rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg shadow-indigo-500/30"
        >
          Create your first collection
        </button>
      </div>
    );
  }

  // Mobile Grid View
  if (isMobile && viewMode === 'grid') {
    return (
      <Tooltip.Provider delayDuration={200}>
        <div className="flex flex-col h-full">
          {/* Header with View Toggle and Info */}
          <div className="sticky top-0 z-10 bg-white border-b border-gray-200 px-4 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-700">Collections</span>
                <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-1 rounded-full">
                  {totalItems}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setViewMode('list')}
                  className="p-2 bg-gray-100 text-gray-600 rounded-lg"
                  aria-label="Switch to list view"
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Scrollable Grid Container */}
          <div className="flex-1 overflow-y-auto px-4 py-3" style={{ maxHeight: 'calc(100vh - 280px)' }}>
            <div className="grid grid-cols-2 gap-3">
              {currentItems.map((collection, index) => (
                <div
                  key={collection._id}
                  className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-all"
                >
                  {/* Image */}
                  <div className="relative aspect-square bg-gradient-to-br from-indigo-100 to-purple-100">
                    {collection.imageUrl ? (
                      <img
                        src={collection.imageUrl}
                        alt={collection.name}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <ImageIcon className="w-8 h-8 text-indigo-400" />
                      </div>
                    )}
                    {index === 0 && (
                      <div className="absolute top-2 right-2">
                        <div className="w-6 h-6 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full flex items-center justify-center shadow-lg">
                          <Star className="w-3 h-3 text-white" />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="p-3">
                    <div className="flex items-start justify-between gap-1 mb-2">
                      <h3 className="text-sm font-semibold text-gray-900 line-clamp-2 flex-1">
                        {collection.name}
                      </h3>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCopyId(collection._id, e);
                        }}
                        className="shrink-0"
                        aria-label="Copy collection ID"
                      >
                        {copiedId === collection._id ? (
                          <span className="text-[8px] font-medium text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                            Copied!
                          </span>
                        ) : (
                          <Copy className="w-3.5 h-3.5 text-gray-400" />
                        )}
                      </button>
                    </div>

                    <div className="flex items-center gap-1 text-xs text-gray-500 mb-3">
                      <Calendar className="w-3 h-3" />
                      {new Date(collection.createdAt).toLocaleDateString()}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => router.push(`/admin/collections/${collection._id}/videos`)}
                        className="flex-1 py-2 bg-indigo-50 text-indigo-600 text-xs font-medium rounded-lg hover:bg-indigo-100 transition-colors"
                        aria-label={`View videos in ${collection.name}`}
                      >
                        View
                      </button>
                      <button
                        onClick={() => onEdit(collection)}
                        className="p-2 bg-gray-50 text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
                        aria-label={`Edit ${collection.name}`}
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setDeleteId(collection._id)}
                        className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                        aria-label={`Delete ${collection.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Mobile Grid Pagination */}
          {totalItems > 0 && (
            <div className="sticky bottom-0 z-10 bg-white border-t border-gray-200 px-4 py-3">
              <div className="flex flex-col gap-2">
                <div className="text-xs text-gray-500 text-center">
                  Showing {startIndex + 1}-{Math.min(endIndex, totalItems)} of {totalItems}
                </div>
                <div className="flex items-center justify-center gap-1">
                  <button
                    onClick={() => goToPage(1)}
                    disabled={currentPage === 1}
                    className="p-2 text-gray-500 hover:text-indigo-600 disabled:opacity-40 disabled:cursor-not-allowed"
                    aria-label="First page"
                  >
                    <ChevronsLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => goToPage(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="p-2 text-gray-500 hover:text-indigo-600 disabled:opacity-40 disabled:cursor-not-allowed"
                    aria-label="Previous page"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  
                  <span className="px-3 py-1.5 text-sm font-medium text-indigo-600 bg-indigo-50 rounded-lg">
                    {currentPage} / {totalPages}
                  </span>
                  
                  <button
                    onClick={() => goToPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="p-2 text-gray-500 hover:text-indigo-600 disabled:opacity-40 disabled:cursor-not-allowed"
                    aria-label="Next page"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => goToPage(totalPages)}
                    disabled={currentPage === totalPages}
                    className="p-2 text-gray-500 hover:text-indigo-600 disabled:opacity-40 disabled:cursor-not-allowed"
                    aria-label="Last page"
                  >
                    <ChevronsRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Delete Confirmation Dialog - Mobile */}
        <AlertDialog.Root open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
          <AlertDialog.Portal>
            <AlertDialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50" />
            <AlertDialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-md bg-white rounded-2xl shadow-2xl z-50 p-6">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                  <Trash2 className="w-6 h-6 text-red-600" />
                </div>
                <div>
                  <AlertDialog.Title className="text-lg font-semibold text-gray-900">
                    Delete Collection
                  </AlertDialog.Title>
                  <AlertDialog.Description className="text-sm text-gray-500 mt-1">
                    This action cannot be undone. The collection will be permanently deleted.
                  </AlertDialog.Description>
                </div>
              </div>
              
              {deleteError && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
                  <p className="text-xs text-red-600">{deleteError}</p>
                </div>
              )}
              
              <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3">
                <AlertDialog.Cancel asChild>
                  <button 
                    className="w-full sm:w-auto px-5 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
                    disabled={deleteLoading}
                  >
                    Cancel
                  </button>
                </AlertDialog.Cancel>
                <AlertDialog.Action asChild>
                  <button
                    onClick={() => deleteId && handleDelete(deleteId)}
                    disabled={deleteLoading}
                    className="w-full sm:w-auto px-5 py-2.5 bg-gradient-to-r from-red-600 to-rose-600 text-white text-sm font-medium rounded-xl hover:from-red-700 hover:to-rose-700 transition-all shadow-lg shadow-red-500/30 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {deleteLoading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Deleting...</span>
                      </>
                    ) : (
                      <span>Delete Collection</span>
                    )}
                  </button>
                </AlertDialog.Action>
              </div>
            </AlertDialog.Content>
          </AlertDialog.Portal>
        </AlertDialog.Root>
      </Tooltip.Provider>
    );
  }

  // Mobile List View
  if (isMobile && viewMode === 'list') {
    return (
      <Tooltip.Provider delayDuration={200}>
        <div className="flex flex-col h-full">
          {/* Header with View Toggle and Info */}
          <div className="sticky top-0 z-10 bg-white border-b border-gray-200 px-4 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-700">Collections</span>
                <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-1 rounded-full">
                  {totalItems}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setViewMode('grid')}
                  className="p-2 bg-gray-100 text-gray-600 rounded-lg"
                  aria-label="Switch to grid view"
                >
                  <Grid className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Scrollable List Container */}
          <div className="flex-1 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 280px)' }}>
            <div className="divide-y divide-gray-100">
              {currentItems.map((collection, index) => (
                <div key={collection._id} className="p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start gap-3">
                    {/* Image */}
                    <div className="relative shrink-0">
                      <div className="w-16 h-16 rounded-lg overflow-hidden bg-gradient-to-br from-indigo-100 to-purple-100 border-2 border-indigo-200/50">
                        {collection.imageUrl ? (
                          <img
                            src={collection.imageUrl}
                            alt={collection.name}
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <ImageIcon className="w-6 h-6 text-indigo-400" />
                          </div>
                        )}
                      </div>
                      {index === 0 && (
                        <div className="absolute -top-1 -right-1">
                          <div className="w-5 h-5 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full flex items-center justify-center shadow-lg">
                            <Star className="w-3 h-3 text-white" />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 
                            onClick={() => router.push(`/admin/collections/${collection._id}/videos`)}
                            className="text-sm font-semibold text-gray-900 hover:text-indigo-600 cursor-pointer line-clamp-2"
                          >
                            {collection.name}
                          </h3>
                          <div className="flex items-center gap-2 mt-1">
                            <div className="flex items-center gap-1 bg-gray-100 px-1.5 py-0.5 rounded">
                              <Hash className="w-2.5 h-2.5 text-gray-500" />
                              <code className="text-[8px] font-mono text-gray-600">
                                {collection._id.slice(-6)}
                              </code>
                            </div>
                            <button
                              onClick={(e) => handleCopyId(collection._id, e)}
                              className="shrink-0"
                              aria-label="Copy collection ID"
                            >
                              {copiedId === collection._id ? (
                                <span className="text-[8px] font-medium text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                                  Copied!
                                </span>
                              ) : (
                                <Copy className="w-3 h-3 text-gray-400" />
                              )}
                            </button>
                          </div>
                        </div>

                        {/* Mobile Menu Button */}
                        <div className="relative">
                          <button
                            onClick={() => setShowMobileMenu(showMobileMenu === collection._id ? null : collection._id)}
                            className="p-2 bg-white border border-gray-200 rounded-lg"
                            aria-label="More options"
                          >
                            <MoreVertical className="w-4 h-4 text-gray-600" />
                          </button>

                          {/* Mobile Action Menu */}
                          {showMobileMenu === collection._id && (
                            <>
                              <div 
                                className="fixed inset-0 z-40"
                                onClick={() => setShowMobileMenu(null)}
                              />
                              <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-xl shadow-2xl border border-gray-200 py-2 z-50">
                                <button
                                  onClick={() => {
                                    router.push(`/admin/collections/${collection._id}/videos`);
                                    setShowMobileMenu(null);
                                  }}
                                  className="w-full px-4 py-3 text-left text-sm text-gray-700 hover:bg-indigo-50 flex items-center gap-3"
                                >
                                  <Upload className="w-4 h-4 text-indigo-500" />
                                  Upload videos
                                </button>
                                <button
                                  onClick={() => {
                                    onEdit(collection);
                                    setShowMobileMenu(null);
                                  }}
                                  className="w-full px-4 py-3 text-left text-sm text-gray-700 hover:bg-amber-50 flex items-center gap-3"
                                >
                                  <Edit className="w-4 h-4 text-amber-500" />
                                  Edit
                                </button>
                                <button
                                  onClick={() => {}}
                                  className="w-full px-4 py-3 text-left text-sm text-gray-700 hover:bg-blue-50 flex items-center gap-3"
                                >
                                  <Share2 className="w-4 h-4 text-blue-500" />
                                  Share
                                </button>
                                <button
                                  onClick={() => {}}
                                  className="w-full px-4 py-3 text-left text-sm text-gray-700 hover:bg-emerald-50 flex items-center gap-3"
                                >
                                  <Download className="w-4 h-4 text-emerald-500" />
                                  Export
                                </button>
                                <div className="h-px bg-gray-100 my-2" />
                                <button
                                  onClick={() => {
                                    setDeleteId(collection._id);
                                    setShowMobileMenu(null);
                                  }}
                                  className="w-full px-4 py-3 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-3"
                                >
                                  <Trash2 className="w-4 h-4 text-red-500" />
                                  Delete
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Date */}
                      <div className="flex items-center gap-2 mt-2 text-xs text-gray-500">
                        <Calendar className="w-3 h-3" />
                        {new Date(collection.createdAt).toLocaleDateString()}
                        <Clock className="w-3 h-3 ml-1" />
                        {new Date(collection.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Mobile List Pagination */}
          {totalItems > 0 && (
            <div className="sticky bottom-0 z-10 bg-white border-t border-gray-200 px-4 py-3">
              <div className="flex flex-col gap-2">
                <div className="text-xs text-gray-500 text-center">
                  Showing {startIndex + 1}-{Math.min(endIndex, totalItems)} of {totalItems}
                </div>
                <div className="flex items-center justify-center gap-1">
                  <button
                    onClick={() => goToPage(1)}
                    disabled={currentPage === 1}
                    className="p-2 text-gray-500 hover:text-indigo-600 disabled:opacity-40 disabled:cursor-not-allowed"
                    aria-label="First page"
                  >
                    <ChevronsLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => goToPage(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="p-2 text-gray-500 hover:text-indigo-600 disabled:opacity-40 disabled:cursor-not-allowed"
                    aria-label="Previous page"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  
                  <span className="px-3 py-1.5 text-sm font-medium text-indigo-600 bg-indigo-50 rounded-lg">
                    {currentPage} / {totalPages}
                  </span>
                  
                  <button
                    onClick={() => goToPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="p-2 text-gray-500 hover:text-indigo-600 disabled:opacity-40 disabled:cursor-not-allowed"
                    aria-label="Next page"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => goToPage(totalPages)}
                    disabled={currentPage === totalPages}
                    className="p-2 text-gray-500 hover:text-indigo-600 disabled:opacity-40 disabled:cursor-not-allowed"
                    aria-label="Last page"
                  >
                    <ChevronsRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Delete Confirmation Dialog - Mobile */}
        <AlertDialog.Root open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
          <AlertDialog.Portal>
            <AlertDialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50" />
            <AlertDialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-md bg-white rounded-2xl shadow-2xl z-50 p-6">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                  <Trash2 className="w-6 h-6 text-red-600" />
                </div>
                <div>
                  <AlertDialog.Title className="text-lg font-semibold text-gray-900">
                    Delete Collection
                  </AlertDialog.Title>
                  <AlertDialog.Description className="text-sm text-gray-500 mt-1">
                    This action cannot be undone. The collection will be permanently deleted.
                  </AlertDialog.Description>
                </div>
              </div>
              
              {deleteError && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
                  <p className="text-xs text-red-600">{deleteError}</p>
                </div>
              )}
              
              <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3">
                <AlertDialog.Cancel asChild>
                  <button 
                    className="w-full sm:w-auto px-5 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
                    disabled={deleteLoading}
                  >
                    Cancel
                  </button>
                </AlertDialog.Cancel>
                <AlertDialog.Action asChild>
                  <button
                    onClick={() => deleteId && handleDelete(deleteId)}
                    disabled={deleteLoading}
                    className="w-full sm:w-auto px-5 py-2.5 bg-gradient-to-r from-red-600 to-rose-600 text-white text-sm font-medium rounded-xl hover:from-red-700 hover:to-rose-700 transition-all shadow-lg shadow-red-500/30 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {deleteLoading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Deleting...</span>
                      </>
                    ) : (
                      <span>Delete Collection</span>
                    )}
                  </button>
                </AlertDialog.Action>
              </div>
            </AlertDialog.Content>
          </AlertDialog.Portal>
        </AlertDialog.Root>
      </Tooltip.Provider>
    );
  }

  // Desktop Table View
  return (
    <Tooltip.Provider delayDuration={200}>
      <div className="flex flex-col h-full">
        {/* Desktop Table Container with Scroll */}
        <div className="flex-1 overflow-auto min-h-0">
          <table className="w-full">
            <thead className="sticky top-0 z-10 bg-gray-50/80 backdrop-blur-sm">
              <tr className="border-b border-gray-200">
                <th className="px-6 py-4 text-left">
                  <div className="flex items-center gap-2">
                    <Tag className="w-4 h-4 text-indigo-500" />
                    <span className="text-xs font-semibold text-gray-700 uppercase tracking-wider">Collection</span>
                  </div>
                </th>
                <th className="px-6 py-4 text-left">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-emerald-500" />
                    <span className="text-xs font-semibold text-gray-700 uppercase tracking-wider">Created</span>
                  </div>
                </th>
                <th className="px-6 py-4 text-right">
                  <span className="text-xs font-semibold text-gray-700 uppercase tracking-wider">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {currentItems.map((collection, index) => (
                <tr 
                  key={collection._id}
                  className={`group transition-all duration-200 ${
                    hoveredRow === collection._id 
                      ? 'bg-gradient-to-r from-indigo-50/50 to-purple-50/50' 
                      : 'hover:bg-gray-50/50'
                  }`}
                  onMouseEnter={() => setHoveredRow(collection._id)}
                  onMouseLeave={() => setHoveredRow(null)}
                >
                  {/* Collection Cell */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-4">
                      {/* Image with hover effect */}
                      <div className="relative">
                        <div className="w-12 h-12 rounded-xl overflow-hidden bg-gradient-to-br from-indigo-100 to-purple-100 border-2 border-indigo-200/50 shadow-sm transition-transform group-hover:scale-105">
                          {collection.imageUrl ? (
                            <img
                              src={collection.imageUrl}
                              alt={collection.name}
                              className="w-full h-full object-cover"
                              loading="lazy"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <ImageIcon className="w-6 h-6 text-indigo-400" />
                            </div>
                          )}
                        </div>
                        {index === 0 && (
                          <div className="absolute -top-1 -right-1">
                            <div className="w-5 h-5 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full flex items-center justify-center shadow-lg">
                              <Star className="w-3 h-3 text-white" />
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Name and ID */}
                      <div>
                        <div className="flex items-center gap-3">
                          <Tooltip.Root>
                            <Tooltip.Trigger asChild>
                              <button
                                onClick={() => router.push(`/admin/collections/${collection._id}/videos`)}
                                className="text-sm font-semibold text-gray-900 hover:text-indigo-600 transition-colors text-left"
                              >
                                {collection.name}
                              </button>
                            </Tooltip.Trigger>
                            <Tooltip.Portal>
                              <Tooltip.Content className="bg-gray-900 text-white text-xs px-3 py-1.5 rounded-lg shadow-xl" sideOffset={5}>
                                View videos in this collection
                                <Tooltip.Arrow className="fill-gray-900" />
                              </Tooltip.Content>
                            </Tooltip.Portal>
                          </Tooltip.Root>
                          
                          <div className="flex items-center gap-1 bg-gray-100 px-2 py-1 rounded-md">
                            <Hash className="w-3 h-3 text-gray-500" />
                            <code className="text-[10px] font-mono text-gray-600">
                              {collection._id.slice(-8)}
                            </code>
                          </div>

                          <Tooltip.Root>
                            <Tooltip.Trigger asChild>
                              <button
                                onClick={(e) => handleCopyId(collection._id, e)}
                                className="opacity-0 group-hover:opacity-100 transition-opacity"
                                aria-label="Copy collection ID"
                              >
                                {copiedId === collection._id ? (
                                  <span className="text-[10px] font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">
                                    Copied!
                                  </span>
                                ) : (
                                  <Copy className="w-3.5 h-3.5 text-gray-400 hover:text-indigo-600" />
                                )}
                              </button>
                            </Tooltip.Trigger>
                            <Tooltip.Portal>
                              <Tooltip.Content className="bg-gray-900 text-white text-xs px-2 py-1 rounded" sideOffset={5}>
                                Copy ID
                                <Tooltip.Arrow className="fill-gray-900" />
                              </Tooltip.Content>
                            </Tooltip.Portal>
                          </Tooltip.Root>
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Date Cell */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-emerald-50 rounded-lg">
                        <Calendar className="w-4 h-4 text-emerald-500" />
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {new Date(collection.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </div>
                        <div className="flex items-center gap-1 mt-1 text-xs text-gray-500">
                          <Clock className="w-3 h-3" />
                          {new Date(collection.createdAt).toLocaleTimeString('en-US', {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Actions Cell */}
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      {/* Primary Actions */}
                      <Tooltip.Root>
                        <Tooltip.Trigger asChild>
                          <button
                            onClick={() => router.push(`/admin/collections/${collection._id}/videos`)}
                            className="p-2.5 bg-white border border-gray-200 text-gray-600 hover:text-indigo-600 hover:border-indigo-200 hover:bg-indigo-50 rounded-xl transition-all shadow-sm"
                            aria-label={`View videos in ${collection.name}`}
                          >
                            <Upload className="w-4 h-4" />
                          </button>
                        </Tooltip.Trigger>
                        <Tooltip.Portal>
                          <Tooltip.Content className="bg-gray-900 text-white text-xs px-3 py-1.5 rounded-lg" sideOffset={5}>
                            Upload videos
                            <Tooltip.Arrow className="fill-gray-900" />
                          </Tooltip.Content>
                        </Tooltip.Portal>
                      </Tooltip.Root>

                      <Tooltip.Root>
                        <Tooltip.Trigger asChild>
                          <button
                            onClick={() => onEdit(collection)}
                            className="p-2.5 bg-white border border-gray-200 text-gray-600 hover:text-amber-600 hover:border-amber-200 hover:bg-amber-50 rounded-xl transition-all shadow-sm"
                            aria-label={`Edit ${collection.name}`}
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                        </Tooltip.Trigger>
                        <Tooltip.Portal>
                          <Tooltip.Content className="bg-gray-900 text-white text-xs px-3 py-1.5 rounded-lg" sideOffset={5}>
                            Edit collection
                            <Tooltip.Arrow className="fill-gray-900" />
                          </Tooltip.Content>
                        </Tooltip.Portal>
                      </Tooltip.Root>

                      {/* Dropdown Menu */}
                      <DropdownMenu.Root>
                        <DropdownMenu.Trigger asChild>
                          <button className="p-2.5 bg-white border border-gray-200 text-gray-600 hover:text-purple-600 hover:border-purple-200 hover:bg-purple-50 rounded-xl transition-all shadow-sm" aria-label="More options">
                            <MoreVertical className="w-4 h-4" />
                          </button>
                        </DropdownMenu.Trigger>

                        <DropdownMenu.Portal>
                          <DropdownMenu.Content 
                            align="end"
                            sideOffset={8}
                            className="bg-white rounded-xl shadow-2xl border border-gray-200 py-2 min-w-[200px] z-50 animate-in fade-in-0 zoom-in-95"
                          >
                            <DropdownMenu.Item
                              onSelect={() => router.push(`/admin/collections/${collection._id}/videos`)}
                              className="px-4 py-2.5 text-sm text-gray-700 hover:bg-indigo-50 cursor-pointer outline-none flex items-center gap-3 group"
                            >
                              <Upload className="w-4 h-4 text-indigo-500 group-hover:scale-110 transition-transform" />
                              <span className="flex-1">Upload videos</span>
                              <span className="text-xs text-gray-400">⌘V</span>
                            </DropdownMenu.Item>
                            
                            <DropdownMenu.Item
                              onSelect={() => onEdit(collection)}
                              className="px-4 py-2.5 text-sm text-gray-700 hover:bg-amber-50 cursor-pointer outline-none flex items-center gap-3 group"
                            >
                              <Edit className="w-4 h-4 text-amber-500 group-hover:scale-110 transition-transform" />
                              <span className="flex-1">Edit collection</span>
                              <span className="text-xs text-gray-400">⌘E</span>
                            </DropdownMenu.Item>
                            
                            <DropdownMenu.Separator className="h-px bg-gray-100 my-2" />
                            
                            <DropdownMenu.Item
                              onSelect={() => {}}
                              className="px-4 py-2.5 text-sm text-gray-700 hover:bg-blue-50 cursor-pointer outline-none flex items-center gap-3 group"
                            >
                              <Share2 className="w-4 h-4 text-blue-500 group-hover:scale-110 transition-transform" />
                              <span className="flex-1">Share collection</span>
                            </DropdownMenu.Item>
                            
                            <DropdownMenu.Item
                              onSelect={() => {}}
                              className="px-4 py-2.5 text-sm text-gray-700 hover:bg-emerald-50 cursor-pointer outline-none flex items-center gap-3 group"
                            >
                              <Download className="w-4 h-4 text-emerald-500 group-hover:scale-110 transition-transform" />
                              <span className="flex-1">Export data</span>
                            </DropdownMenu.Item>
                            
                            <DropdownMenu.Separator className="h-px bg-gray-100 my-2" />
                            
                            <DropdownMenu.Item
                              onSelect={() => setDeleteId(collection._id)}
                              className="px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 cursor-pointer outline-none flex items-center gap-3 group"
                            >
                              <Trash2 className="w-4 h-4 text-red-500 group-hover:scale-110 transition-transform" />
                              <span className="flex-1">Delete collection</span>
                              <span className="text-xs text-gray-400">⌘⌫</span>
                            </DropdownMenu.Item>
                          </DropdownMenu.Content>
                        </DropdownMenu.Portal>
                      </DropdownMenu.Root>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Desktop Pagination */}
        {totalItems > 0 && (
          <div className="border-t border-gray-200 bg-gray-50/50 px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-500">
                Showing <span className="font-medium text-gray-900">{startIndex + 1}</span> to{' '}
                <span className="font-medium text-gray-900">{Math.min(endIndex, totalItems)}</span> of{' '}
                <span className="font-medium text-gray-900">{totalItems}</span> collections
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => goToPage(1)}
                  disabled={currentPage === 1}
                  className="p-2 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                  aria-label="First page"
                >
                  <ChevronsLeft className="w-4 h-4" />
                </button>
                
                <button
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="p-2 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                  aria-label="Previous page"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                
                <div className="flex items-center gap-1 px-3">
                  {getPageNumbers().map((page, index) => (
                    page === '...' ? (
                      <span key={`dots-${index}`} className="px-3 py-1.5 text-gray-400 text-sm">...</span>
                    ) : (
                      <button
                        key={page}
                        onClick={() => goToPage(Number(page))}
                        className={`min-w-[36px] h-9 text-sm font-medium rounded-lg transition-all ${
                          currentPage === page
                            ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-500/30'
                            : 'text-gray-600 hover:bg-indigo-50 hover:text-indigo-600'
                        }`}
                        aria-label={`Page ${page}`}
                        aria-current={currentPage === page ? 'page' : undefined}
                      >
                        {page}
                      </button>
                    )
                  ))}
                </div>

                <button
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="p-2 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                  aria-label="Next page"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                
                <button
                  onClick={() => goToPage(totalPages)}
                  disabled={currentPage === totalPages}
                  className="p-2 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                  aria-label="Last page"
                >
                  <ChevronsRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Delete Confirmation Dialog - Desktop */}
        <AlertDialog.Root open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
          <AlertDialog.Portal>
            <AlertDialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50" />
            <AlertDialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-white rounded-2xl shadow-2xl z-50 p-6">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                  <Trash2 className="w-6 h-6 text-red-600" />
                </div>
                <div>
                  <AlertDialog.Title className="text-lg font-semibold text-gray-900">
                    Delete Collection
                  </AlertDialog.Title>
                  <AlertDialog.Description className="text-sm text-gray-500 mt-1">
                    This action cannot be undone. The collection will be permanently deleted.
                  </AlertDialog.Description>
                </div>
              </div>
              
              {deleteError && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
                  <p className="text-xs text-red-600">{deleteError}</p>
                </div>
              )}
              
              <div className="flex items-center justify-end gap-3">
                <AlertDialog.Cancel asChild>
                  <button 
                    className="px-5 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
                    disabled={deleteLoading}
                  >
                    Cancel
                  </button>
                </AlertDialog.Cancel>
                <AlertDialog.Action asChild>
                  <button
                    onClick={() => deleteId && handleDelete(deleteId)}
                    disabled={deleteLoading}
                    className="px-5 py-2.5 bg-gradient-to-r from-red-600 to-rose-600 text-white text-sm font-medium rounded-xl hover:from-red-700 hover:to-rose-700 transition-all shadow-lg shadow-red-500/30 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    {deleteLoading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Deleting...</span>
                      </>
                    ) : (
                      <span>Delete Collection</span>
                    )}
                  </button>
                </AlertDialog.Action>
              </div>
            </AlertDialog.Content>
          </AlertDialog.Portal>
        </AlertDialog.Root>
      </div>
    </Tooltip.Provider>
  );
}