"use client";

import { useEffect, useState } from "react";
import { API_ENDPOINTS } from "@/lib/api";
import { 
  LayoutGrid, 
  Film, 
  Tag, 
  Clock,
  Play,
  Image as ImageIcon,
  ChevronRight,
  RefreshCw,
  Layers
} from "lucide-react";
import Link from "next/link";

interface Collection {
  _id: string;
  name: string;
  imageUrl: string;
  createdAt: string;
}

interface Video {
  _id: string;
  videoUrl: string;
  posterUrl?: string;
  products?: any[];
  createdAt?: string;
}

export default function AdminPage() {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [videos, setVideos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [hoveredVideo, setHoveredVideo] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      const colRes = await fetch(API_ENDPOINTS.collections);
      const colData = await colRes.json();
      const collectionList = colData.data || [];
      setCollections(collectionList);

      let allVideos: any[] = [];

      for (let col of collectionList) {
        const vidRes = await fetch(
          `${API_ENDPOINTS.videos}?collectionId=${col._id}`
        );
        const vidData = await vidRes.json();
        if (vidData.data) {
          allVideos = [...allVideos, ...vidData.data];
        }
      }

      setVideos(allVideos);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchDashboardData();
    setRefreshing(false);
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const totalCollections = collections.length;
  const totalVideos = videos.length;
  const totalProducts = videos.reduce((acc, v) => acc + (v.products?.length || 0), 0);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-3 border-gray-200 border-t-gray-900 rounded-full animate-spin mx-auto" />
          <p className="text-gray-500 mt-4">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Simple Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gray-900 rounded-lg">
                <LayoutGrid className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">Dashboard</h1>
                <p className="text-sm text-gray-500">Welcome back, Admin</p>
              </div>
            </div>

            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="p-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <RefreshCw className={`w-5 h-5 text-gray-600 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="px-4 sm:px-6 lg:px-8 py-6 max-w-7xl mx-auto">
        {/* Stats Cards - Simple Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-indigo-50 rounded-lg">
                <Layers className="w-5 h-5 text-indigo-600" />
              </div>
              <span className="text-sm text-gray-500">Collections</span>
            </div>
            <p className="text-3xl font-bold text-gray-900">{totalCollections}</p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-purple-50 rounded-lg">
                <Film className="w-5 h-5 text-purple-600" />
              </div>
              <span className="text-sm text-gray-500">Videos</span>
            </div>
            <p className="text-3xl font-bold text-gray-900">{totalVideos}</p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-amber-50 rounded-lg">
                <Tag className="w-5 h-5 text-amber-600" />
              </div>
              <span className="text-sm text-gray-500">Products</span>
            </div>
            <p className="text-3xl font-bold text-gray-900">{totalProducts}</p>
          </div>
        </div>

        {/* Quick Actions - Simple Row */}
        {/* <div className="flex flex-wrap gap-3 mb-8">
          <Link
            href="/admin/collections"
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium"
          >
            Manage Collections
          </Link>
          <Link
            href="/admin/videos"
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm font-medium"
          >
            Manage Videos
          </Link>
        </div> */}

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Collections */}
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <h2 className="font-semibold text-gray-900">Recent Collections</h2>
              {/* <Link 
                href="/admin/collections"
                className="text-sm text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
              >
                View all
                <ChevronRight className="w-4 h-4" />
              </Link> */}
            </div>
            
            <div className="p-6">
              {collections.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {collections.slice(0, 4).map((col) => (
                    <div key={col._id}>
                      <div className="aspect-square rounded-lg overflow-hidden bg-gray-100 mb-2">
                        {col.imageUrl ? (
                          <img
                            src={col.imageUrl}
                            alt={col.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gray-100">
                            <ImageIcon className="w-6 h-6 text-gray-400" />
                          </div>
                        )}
                      </div>
                      <p className="text-sm font-medium text-gray-700 truncate">{col.name}</p>
                      <p className="text-xs text-gray-400">{formatDate(col.createdAt)}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-gray-500 py-8">No collections yet</p>
              )}
            </div>
          </div>

          {/* Recent Videos */}
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <h2 className="font-semibold text-gray-900">Recent Videos</h2>
              {/* <Link 
                href="/admin/videos"
                className="text-sm text-purple-600 hover:text-purple-700 flex items-center gap-1"
              >
                View all
                <ChevronRight className="w-4 h-4" />
              </Link> */}
            </div>
            
            <div className="p-6">
              {videos.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {videos.slice(0, 4).map((video) => (
                    <div 
                      key={video._id}
                      onMouseEnter={() => setHoveredVideo(video._id)}
                      onMouseLeave={() => setHoveredVideo(null)}
                    >
                      <div className="relative aspect-video rounded-lg overflow-hidden bg-gray-100 mb-2">
                        {video.posterUrl ? (
                          <img
                            src={video.posterUrl}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gray-100">
                            <Film className="w-5 h-5 text-gray-400" />
                          </div>
                        )}
                        
                        {hoveredVideo === video._id && (
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                            <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
                              <Play className="w-4 h-4 text-gray-900 ml-0.5" />
                            </div>
                          </div>
                        )}

                        {video.products?.length > 0 && (
                          <div className="absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded-full">
                            {video.products.length}
                          </div>
                        )}
                      </div>
                      <p className="text-xs text-gray-400">
                        {video.createdAt ? formatDate(video.createdAt) : 'Recently added'}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-gray-500 py-8">No videos yet</p>
              )}
            </div>
          </div>
        </div>

        {/* Simple Activity Row */}
        {(collections.length > 0 || videos.length > 0) && (
          <div className="mt-6 bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-center gap-3 text-sm text-gray-600">
              <Clock className="w-4 h-4 text-gray-400" />
              <span>Last updated: Just now</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}