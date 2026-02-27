// product-tag-modal.tsx
"use client";

import { useEffect, useState, useCallback } from "react";
import { API_ENDPOINTS } from "@/lib/api";
import { Search, X, Package, Check, Loader2, AlertCircle } from "lucide-react";
import { debounce } from "lodash";

interface Product {
  shopifyProductId: string;
  title: string;
  image?: string;
  vendor?: string;
}

interface ProductTagModalProps {
  videoId: string;
  onClose: () => void;
  onSuccess: () => void;
}

export default function ProductTagModal({ 
  videoId, 
  onClose, 
  onSuccess 
}: ProductTagModalProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [selected, setSelected] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  // Debounced search
  const debouncedSearch = useCallback(
    debounce(async (query: string) => {
      setLoading(true);
      try {
        const url = query
          ? `${API_ENDPOINTS.shopifySearch}?query=${encodeURIComponent(query)}`
          : `${API_ENDPOINTS.shopifyProducts}`;

        const res = await fetch(url);
        const data = await res.json();
        setProducts(data.data || []);
      } catch (error) {
        console.error("Failed to fetch products", error);
      } finally {
        setLoading(false);
      }
    }, 400),
    []
  );

  useEffect(() => {
    debouncedSearch('');
    return () => debouncedSearch.cancel();
  }, [debouncedSearch]);

  const toggleProduct = (product: Product) => {
    setSelected((prev) => {
      const exists = prev.find(p => p.shopifyProductId === product.shopifyProductId);
      if (exists) {
        return prev.filter(p => p.shopifyProductId !== product.shopifyProductId);
      }
      return [...prev, product];
    });
    setMessage(null);
  };

  const handleAdd = async () => {
    if (!videoId || selected.length === 0) return;

    setSubmitting(true);
    try {
      const res = await fetch(`${API_ENDPOINTS.videos}/${videoId}/products`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ products: selected }),
      });

      const data = await res.json();

      if (res.ok) {
        const match = data.message.match(/(\d+)/);
        const addedCount = match ? parseInt(match[0]) : 0;
        
        if (addedCount === 0) {
          setMessage({ type: 'info', text: 'Already tagged' });
        } else {
          setMessage({ type: 'success', text: `${addedCount} added` });
          setTimeout(onSuccess, 800);
        }
      } else {
        setMessage({ type: 'error', text: data.message || "Failed" });
      }
    } catch {
      setMessage({ type: 'error', text: "Failed" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-end sm:items-center justify-center z-50 p-0 sm:p-4">
      <div className="bg-white w-full sm:w-[440px] rounded-t-xl sm:rounded-xl shadow-xl max-h-[90vh] sm:max-h-[80vh] flex flex-col">
        
        {/* Header - Smaller */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
          <h2 className="text-sm font-medium text-gray-900">Tag Products</h2>
          <button 
            onClick={onClose}
            className="p-1.5 -mr-1.5 hover:bg-gray-50 rounded-lg transition-colors"
          >
            <X className="w-4 h-4 text-gray-500" />
          </button>
        </div>

        {/* Search - Compact */}
        <div className="px-4 py-3 border-b border-gray-100">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
            <input
              type="text"
              placeholder="Search..."
              className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-gray-400 transition-colors"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                debouncedSearch(e.target.value);
              }}
            />
          </div>
        </div>

        {/* Message - Compact */}
        {message && (
          <div className={`mx-4 mt-3 p-2 rounded-lg flex items-center gap-1.5 text-xs ${
            message.type === 'success' ? 'bg-gray-50 text-gray-900' :
            message.type === 'info' ? 'bg-gray-50 text-gray-600' :
            'bg-red-50 text-red-600'
          }`}>
            {message.type === 'success' ? <Check className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
            {message.text}
          </div>
        )}

        {/* Product List - Scrollable with max height */}
        <div className="flex-1 overflow-y-auto min-h-0 px-4 py-2">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-5 h-5 animate-spin text-gray-300" />
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-8">
              <Package className="w-8 h-8 text-gray-300 mx-auto mb-2" />
              <p className="text-xs text-gray-500">No products</p>
            </div>
          ) : (
            <div className="space-y-1">
              {products.map((product) => {
                const isSelected = selected.some(p => p.shopifyProductId === product.shopifyProductId);

                return (
                  <div
                    key={product.shopifyProductId}
                    onClick={() => toggleProduct(product)}
                    className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-colors ${
                      isSelected ? 'bg-gray-50' : 'hover:bg-gray-50'
                    }`}
                  >
                    <div className={`w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 ${
                      isSelected ? 'bg-gray-900 border-gray-900' : 'border-gray-300'
                    }`}>
                      {isSelected && <Check className="w-3 h-3 text-white" />}
                    </div>
                    
                    <img
                      src={product.image || '/placeholder.jpg'}
                      className="w-7 h-7 rounded object-cover bg-gray-100 flex-shrink-0"
                      alt=""
                    />
                    
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-gray-900 truncate">
                        {product.title}
                      </p>
                      {product.vendor && (
                        <p className="text-[10px] text-gray-500 truncate">
                          {product.vendor}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer - Compact buttons */}
        <div className="px-4 py-3 border-t border-gray-100 bg-gray-50/50">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] text-gray-500">
              {selected.length} selected
            </span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="flex-1 px-3 py-1.5 text-xs border border-gray-200 rounded-lg bg-white hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleAdd}
              disabled={submitting || selected.length === 0}
              className="flex-1 px-3 py-1.5 text-xs bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors disabled:opacity-40 disabled:hover:bg-gray-900"
            >
              {submitting ? (
                <span className="flex items-center justify-center gap-1">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  Adding
                </span>
              ) : (
                `Add ${selected.length > 0 ? `(${selected.length})` : ''}`
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}