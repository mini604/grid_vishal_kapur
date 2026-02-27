//video collection
"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import VideoGrid from "@/components/admin/videos/VideoGrid";
import VideoUploadModal from "@/components/admin/videos/VideoModal";
import { API_ENDPOINTS } from "@/lib/api";
import { Film, Upload, Search, Grid3x3, LayoutList } from "lucide-react";

export default function VideosPage() {
  const { collectionId } = useParams();
  const [videos, setVideos] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [searchTerm, setSearchTerm] = useState("");

  const fetchVideos = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `${API_ENDPOINTS.videos}?collectionId=${collectionId}`
      );
      const data = await res.json();
      setVideos(data.data || []);
    } catch (error) {
      console.error("Failed to fetch videos:", error);
    } finally {
      setLoading(false);
    }
  }, [collectionId]);

  useEffect(() => {
    fetchVideos();
  }, [fetchVideos]);

  const filteredVideos = videos.filter(video => 
    video.collection?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    video.title?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white/80 backdrop-blur-sm p-4 md:p-6 rounded-2xl shadow-sm border border-gray-200/50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-black rounded-xl">
              <Film className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-semibold text-gray-900">Video Library</h1>
              <p className="text-sm text-gray-500 mt-0.5">
                {filteredVideos.length} {filteredVideos.length === 1 ? 'video' : 'videos'} available
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            {/* View Toggle */}
            <div className="flex items-center bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setViewMode("grid")}
                className={`p-2 rounded-md transition-all ${
                  viewMode === "grid" 
                    ? "bg-white shadow-sm text-black" 
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                <Grid3x3 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`p-2 rounded-md transition-all ${
                  viewMode === "list" 
                    ? "bg-white shadow-sm text-black" 
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                <LayoutList className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={() => setOpen(true)}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 bg-black text-white px-5 py-2.5 rounded-xl hover:bg-gray-800 transition-all duration-200 shadow-md hover:shadow-lg active:scale-95 text-sm font-medium"
            >
              <Upload className="w-4 h-4" />
              <span>Upload Video</span>
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search videos by title or collection..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-black/10 focus:border-black transition-all bg-white/80 backdrop-blur-sm"
          />
        </div>

        {/* Video Grid */}
        {loading ? (
          <div className="grid gap-4 md:gap-6 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-gray-200 rounded-2xl h-48 md:h-64"></div>
                <div className="mt-3 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredVideos.length === 0 ? (
          <div className="text-center py-12 bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-200/50">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
              <Film className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-1">No videos found</h3>
            <p className="text-sm text-gray-500 mb-4">
              {searchTerm ? "Try adjusting your search" : "Get started by uploading your first video"}
            </p>
            {!searchTerm && (
              <button
                onClick={() => setOpen(true)}
                className="inline-flex items-center gap-2 bg-black text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition-colors text-sm"
              >
                <Upload className="w-4 h-4" />
                Upload Video
              </button>
            )}
          </div>
        ) : (
          <VideoGrid videos={filteredVideos} refresh={fetchVideos} viewMode={viewMode} />
        )}

        {/* Upload Modal */}
        {open && (
          <VideoUploadModal
            collectionId={collectionId as string}
            onClose={() => setOpen(false)}
            onSuccess={() => {
              fetchVideos();
              setOpen(false);
            }}
          />
        )}
      </div>
    </div>
  );
}