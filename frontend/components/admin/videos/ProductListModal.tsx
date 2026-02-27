// product-list-modal.tsx
"use client";

import { useState } from "react";
import { X, Trash2, Package, AlertCircle } from "lucide-react";
import { API_ENDPOINTS } from "@/lib/api";

interface Product {
  shopifyProductId: string;
  title: string;
  image?: string;
  vendor?: string;
}

interface ProductListModalProps {
  video: {
    _id: string;
    products?: Product[];
  };
  onClose: () => void;
  onSuccess: () => void;
}

export default function ProductListModal({ video, onClose, onSuccess }: ProductListModalProps) {
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleRemoveProduct = async (shopifyProductId: string) => {
    setRemovingId(shopifyProductId);
    setMessage(null);
    
    try {
      const response = await fetch(
        `${API_ENDPOINTS.videos}/${video._id}/products/${shopifyProductId}`,
        { method: "DELETE" }
      );

      if (response.ok) {
        setMessage({ type: 'success', text: 'Product removed' });
        setTimeout(() => {
          onSuccess();
          setMessage(null);
        }, 800);
      } else {
        setMessage({ type: 'error', text: 'Failed to remove' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Something went wrong' });
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-end sm:items-center justify-center z-50 p-0 sm:p-4">
      <div className="bg-white w-full sm:w-[440px] rounded-t-xl sm:rounded-xl shadow-xl max-h-[90vh] sm:max-h-[80vh] flex flex-col">
        
        {/* Header - Compact */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
          <h2 className="text-sm font-medium text-gray-900">
            Tagged Products {video.products?.length ? `(${video.products.length})` : ''}
          </h2>
          <button 
            onClick={onClose}
            className="p-1.5 -mr-1.5 hover:bg-gray-50 rounded-lg transition-colors"
          >
            <X className="w-4 h-4 text-gray-500" />
          </button>
        </div>

        {/* Message */}
        {message && (
          <div className={`mx-4 mt-3 p-2 rounded-lg flex items-center gap-1.5 text-xs ${
            message.type === 'success' ? 'bg-gray-50 text-gray-900' : 'bg-red-50 text-red-600'
          }`}>
            <AlertCircle className="w-3.5 h-3.5" />
            {message.text}
          </div>
        )}

        {/* Product List */}
        <div className="flex-1 overflow-y-auto min-h-0 px-4 py-2">
          {!video.products?.length ? (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="w-12 h-12 rounded-full bg-gray-50 flex items-center justify-center mb-3">
                <Package className="w-5 h-5 text-gray-400" />
              </div>
              <p className="text-xs text-gray-500">No products tagged yet</p>
              <p className="text-[10px] text-gray-400 mt-1">Tag products to feature in your video</p>
            </div>
          ) : (
            <div className="space-y-1.5">
              {video.products.map((product) => (
                <div
                  key={product.shopifyProductId}
                  className="flex items-center gap-3 p-2.5 rounded-lg border border-gray-100 hover:border-gray-200 transition-colors"
                >
                  <img
                    src={product.image || '/placeholder.jpg'}
                    className="w-8 h-8 rounded object-cover bg-gray-100 flex-shrink-0"
                    alt=""
                  />
                  
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-gray-900 truncate font-medium">
                      {product.title}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      {product.vendor && (
                        <span className="text-[10px] text-gray-500 truncate">
                          {product.vendor}
                        </span>
                      )}
                      <span className="text-[8px] text-gray-400">
                        ID: {product.shopifyProductId.slice(-6)}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleRemoveProduct(product.shopifyProductId)}
                    disabled={removingId === product.shopifyProductId}
                    className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-30"
                    title="Remove product"
                  >
                    {removingId === product.shopifyProductId ? (
                      <div className="w-3.5 h-3.5 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin" />
                    ) : (
                      <Trash2 className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer - Simple */}
        <div className="px-4 py-3 border-t border-gray-100 bg-gray-50/50">
          <button
            onClick={onClose}
            className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg bg-white hover:bg-gray-50 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}