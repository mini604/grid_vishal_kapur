//video Card
"use client";

import { useState, useRef } from "react";
import ProductTagModal from "./ProductTagModel";
import ProductListModal from "./ProductListModal";
import { Tag, Trash2, Volume2, VolumeX } from "lucide-react";
import { API_ENDPOINTS } from "@/lib/api";

export default function VideoCard({ video, refresh }: any) {
  const [openTagModal, setOpenTagModal] = useState(false);
  const [openProductsModal, setOpenProductsModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const response = await fetch(`${API_ENDPOINTS.videos}/${video._id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        refresh();
      }
    } catch (error) {
      console.error("Delete error:", error);
    } finally {
      setIsDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  const handleMouseEnter = () => {
    if (videoRef.current) {
      videoRef.current.play();
    }
  };

  const handleMouseLeave = () => {
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const taggedCount = video.products?.length || 0;

  return (
    <>
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow">
        {/* Video Container */}
        <div 
          className="relative aspect-[9/16] bg-black group"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        >
          <video
            ref={videoRef}
            src={video.videoUrl}
            poster={video.posterUrl}
            className="w-full h-full object-cover"
            muted={isMuted}
            playsInline
            loop
          />

          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

          {/* Delete Button */}
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="absolute top-2 right-2 w-8 h-8 bg-black/60 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-red-500 transition-colors z-10"
            title="Delete video"
          >
            <Trash2 className="w-4 h-4 text-white" />
          </button>

          {/* Mute/Unmute Button */}
          <button
            onClick={toggleMute}
            className="absolute bottom-2 right-2 w-8 h-8 bg-black/60 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-black/80 transition-colors z-10 opacity-0 group-hover:opacity-100"
            title={isMuted ? "Unmute" : "Mute"}
          >
            {isMuted ? (
              <VolumeX className="w-4 h-4 text-white" />
            ) : (
              <Volume2 className="w-4 h-4 text-white" />
            )}
          </button>

          {/* Product Count Badge */}
          {taggedCount > 0 && (
            <button
              onClick={() => setOpenProductsModal(true)}
              className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-sm text-white text-xs px-3 py-1.5 rounded-full flex items-center gap-1.5 hover:bg-black/80 transition-colors z-10"
            >
              <Tag className="w-3.5 h-3.5" />
              <span>{taggedCount} {taggedCount === 1 ? 'Product' : 'Products'}</span>
            </button>
          )}
        </div>

        {/* Footer */}
        <div className="p-3">
          <button
            onClick={() => setOpenTagModal(true)}
            className="w-full flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2.5 rounded-lg transition-colors text-sm font-medium"
          >
            <Tag className="w-4 h-4" />
            Add Products
          </button>
        </div>
      </div>

      {/* Modals */}
      {openTagModal && (
        <ProductTagModal
          videoId={video._id}
          onClose={() => setOpenTagModal(false)}
          onSuccess={() => {
            refresh();
            setOpenTagModal(false);
          }}
        />
      )}

      {openProductsModal && (
        <ProductListModal
          video={video}
          onClose={() => setOpenProductsModal(false)}
          onSuccess={refresh}
        />
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-6">
            <h3 className="text-lg font-semibold mb-2">Delete Video</h3>
            <p className="text-sm text-gray-600 mb-6">
              Are you sure you want to delete this video? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 px-4 py-2.5 text-sm border rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 px-4 py-2.5 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
                disabled={isDeleting}
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}