"use client";

import { useState, useEffect } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import * as Label from "@radix-ui/react-label";
import { X, Upload, Image as ImageIcon } from "lucide-react";
import { API_ENDPOINTS } from "@/lib/api";

interface Collection {
  _id: string;
  name: string;
  imageUrl: string;
}

interface CollectionModalProps {
  collection: Collection | null;
  onSuccess: () => void;
}

export default function CollectionModal({ collection, onSuccess }: CollectionModalProps) {
  const [name, setName] = useState<string>("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [dragActive, setDragActive] = useState<boolean>(false);

  const resetForm = () => {
  setName("");
  setFile(null);
  setPreview(null);
};

  useEffect(() => {
    if (collection) {
      setName(collection.name);
      setPreview(collection.imageUrl);
    } else {
      setName("");
      setPreview(null);
      setFile(null);
    }
  }, [collection]);

  useEffect(() => {
  return () => {
    if (preview && preview.startsWith("blob:")) {
      URL.revokeObjectURL(preview);
    }
  };
}, [preview]);

  const handleDrag = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.type.startsWith("image/")) {
      setFile(droppedFile);
      setPreview(URL.createObjectURL(droppedFile));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      setFile(selected);
      setPreview(URL.createObjectURL(selected));
    }
  };

  const handleSubmit = async () => {
  if (!name.trim() || loading) return;

  const formData = new FormData();
  formData.append("name", name.trim());

  if (file) {
    formData.append("image", file);
  }

  setLoading(true);

  try {
    const method = collection ? "PUT" : "POST";
    const url = collection
      ? `${API_ENDPOINTS.collections}/${collection._id}`
      : API_ENDPOINTS.collections;

    const response = await fetch(url, {
      method,
      body: formData,
    });

    if (!response.ok) {
      throw new Error("Failed to save collection");
    }

    // ✅ IMPORTANT — form clear
    resetForm();

    // ✅ parent refresh / modal close
    onSuccess?.();

  } catch (error) {
    console.error("Failed to save collection:", error);
    alert("Failed to save collection. Please try again.");
  } finally {
    setLoading(false);
  }
};
  const clearImage = () => {
    setFile(null);
    setPreview(null);
  };

  return (
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 bg-black/40 z-50" />
      <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-white rounded-xl shadow-2xl z-50 overflow-hidden mx-4 sm:mx-0">
        {/* Simple Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-200">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="w-7 h-7 sm:w-8 sm:h-8 bg-gray-900 rounded-lg flex items-center justify-center">
              <ImageIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
            </div>
            <Dialog.Title className="text-sm sm:text-base font-semibold text-gray-900">
              {collection ? "Edit collection" : "New collection"}
            </Dialog.Title>
          </div>
          <Dialog.Close asChild>
            <button className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <X className="w-4 h-4 sm:w-5 sm:h-5 text-gray-500" />
            </button>
          </Dialog.Close>
        </div>

        {/* Form Content */}
        <div className="p-4 sm:p-6 space-y-4 sm:space-y-5">
          {/* Name Field */}
          <div className="space-y-1 sm:space-y-1.5">
            <Label.Root htmlFor="name" className="text-xs sm:text-sm font-medium text-gray-700">
              Name
            </Label.Root>
            <input
              id="name"
              type="text"
              value={name}
              placeholder="Summer 2024"
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 sm:px-4 py-2 sm:py-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent outline-none transition-all placeholder:text-gray-400"
              autoFocus
            />
          </div>

          {/* Image Upload */}
          <div className="space-y-1 sm:space-y-1.5">
            <Label.Root className="text-xs sm:text-sm font-medium text-gray-700">
              Cover image
            </Label.Root>
            
            {!preview ? (
              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                className={`relative border-2 border-dashed rounded-lg p-4 sm:p-6 transition-all ${
                  dragActive 
                    ? "border-gray-900 bg-gray-50" 
                    : "border-gray-300 hover:border-gray-400 hover:bg-gray-50"
                }`}
              >
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div className="text-center">
                  <Upload className={`w-5 h-5 sm:w-6 sm:h-6 mx-auto mb-1.5 sm:mb-2 transition-colors ${
                    dragActive ? "text-gray-900" : "text-gray-400"
                  }`} />
                  <p className="text-xs sm:text-sm text-gray-600">
                    <span className="font-medium text-gray-900">Click to upload</span> or drag
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    PNG, JPG up to 10MB
                  </p>
                </div>
              </div>
            ) : (
              <div className="relative group">
                <img
                  src={preview}
                  alt="Preview"
                  className="w-full h-32 sm:h-40 object-cover rounded-lg border border-gray-200"
                />
                <button
                  onClick={clearImage}
                  className="absolute top-2 right-2 p-1.5 bg-white rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity hover:bg-gray-50"
                >
                  <X className="w-3.5 h-3.5 text-gray-600" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 sm:gap-3 px-4 sm:px-6 py-3 sm:py-4 bg-gray-50 border-t border-gray-200">
          <Dialog.Close asChild>
            <button className="px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-medium text-gray-600 hover:text-gray-900 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
              Cancel
            </button>
          </Dialog.Close>
          <button
            onClick={handleSubmit}
            disabled={loading || !name.trim()}
            className="px-3 sm:px-4 py-1.5 sm:py-2 bg-gray-900 text-white text-xs sm:text-sm font-medium rounded-lg hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-1.5 sm:gap-2 min-w-[70px] sm:min-w-[80px] justify-center"
          >
            {loading ? (
              <>
                <div className="w-3.5 h-3.5 sm:w-4 sm:h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Saving</span>
              </>
            ) : (
              collection ? "Save" : "Create"
            )}
          </button>
        </div>
      </Dialog.Content>
    </Dialog.Portal>
  );
}