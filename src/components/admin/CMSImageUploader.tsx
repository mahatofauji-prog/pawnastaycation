import React, { useState, useRef } from 'react';
import { Upload, X, RefreshCw, Trash2, ArrowLeft, ArrowRight, Eye, AlertCircle } from 'lucide-react';
import { api } from '../../lib/api';

interface UploadItem {
  id: string;
  file: File;
  status: 'pending' | 'uploading' | 'success' | 'failed';
  progress: number;
  url?: string;
  error?: string;
}

interface CMSImageUploaderProps {
  images: string[] | string; // Pass string for single, string[] for multiple
  onChange: (urls: string[] | string) => void;
  multiple?: boolean;
  label?: string;
  maxSizeMB?: number;
  folder?: string;
}

export function CMSImageUploader({
  images,
  onChange,
  multiple = false,
  label = 'Upload Image',
  maxSizeMB = 15,
  folder = 'uploads',
}: CMSImageUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadQueue, setUploadQueue] = useState<UploadItem[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  // Normalize images to always work with string[] internally
  const imageList = Array.isArray(images)
    ? images
    : images
    ? [images]
    : [];

  const handleFileSelection = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []) as File[];
    if (selectedFiles.length === 0) return;
    addFilesToQueue(selectedFiles);
    // Clear input so same file can be selected again
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const addFilesToQueue = (files: File[]) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
    const newItems: UploadItem[] = [];

    for (const file of files) {
      // Validate file type
      if (!allowedTypes.includes(file.type)) {
        newItems.push({
          id: `upload-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
          file,
          status: 'failed',
          progress: 0,
          error: `Unsupported file type "${file.name}". Please select JPG, JPEG, PNG, or WEBP.`,
        });
        continue;
      }

      // Validate file size
      if (file.size > maxSizeMB * 1024 * 1024) {
        newItems.push({
          id: `upload-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
          file,
          status: 'failed',
          progress: 0,
          error: `File is too large (${(file.size / (1024 * 1024)).toFixed(1)}MB). Max limit is ${maxSizeMB}MB.`,
        });
        continue;
      }

      const item: UploadItem = {
        id: `upload-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        file,
        status: 'pending',
        progress: 0,
      };
      newItems.push(item);
    }

    if (newItems.length === 0) return;

    if (!multiple) {
      // Single upload: replace existing queue entirely
      setUploadQueue([newItems[0]]);
      if (newItems[0].status === 'pending') {
        startUpload(newItems[0]);
      }
    } else {
      setUploadQueue((prev) => {
        const updated = [...prev, ...newItems];
        // Automatically start uploading any pending files
        setTimeout(() => {
          newItems.filter((i) => i.status === 'pending').forEach((item) => startUpload(item));
        }, 10);
        return updated;
      });
    }
  };

  const startUpload = async (item: UploadItem) => {
    // Set status to uploading with 0%
    setUploadQueue((prev) =>
      prev.map((q) => (q.id === item.id ? { ...q, status: 'uploading', progress: 0 } : q))
    );

    try {
      const url = await api.uploadImage(item.file, {
        folder,
        filename: item.file.name,
        onProgress: (percent) => {
          setUploadQueue((prev) =>
            prev.map((q) => (q.id === item.id ? { ...q, progress: percent } : q))
          );
        },
      });
      
      // Update queue to success
      setUploadQueue((prev) =>
        prev.map((q) => (q.id === item.id ? { ...q, status: 'success', progress: 100, url } : q))
      );

      // Add to final image list
      if (!multiple) {
        onChange(url);
        // Clear queue after a short delay
        setTimeout(() => {
          setUploadQueue([]);
        }, 1000);
      } else {
        const currentUrls = Array.isArray(images) ? [...images] : images ? [images] : [];
        onChange([...currentUrls, url]);
      }
    } catch (err) {
      console.error('CMSImageUploader failed upload:', err);
      setUploadQueue((prev) =>
        prev.map((q) =>
          q.id === item.id
            ? { ...q, status: 'failed', error: (err as Error).message || 'Upload failed.' }
            : q
        )
      );
    }
  };

  const handleRetry = (id: string) => {
    const item = uploadQueue.find((q) => q.id === id);
    if (!item) return;
    startUpload(item);
  };

  const handleRemoveQueueItem = (id: string) => {
    setUploadQueue((prev) => prev.filter((q) => q.id !== id));
  };

  const handleDeleteImage = (indexToDelete: number) => {
    if (confirm('Are you sure you want to delete this image?')) {
      const updated = imageList.filter((_, idx) => idx !== indexToDelete);
      if (!multiple) {
        onChange('');
      } else {
        onChange(updated);
      }
    }
  };

  const handleMoveImage = (index: number, direction: 'left' | 'right') => {
    if (!multiple) return;
    const targetIdx = direction === 'left' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= imageList.length) return;

    const temp = [...imageList];
    const item = temp[index];
    temp[index] = temp[targetIdx];
    temp[targetIdx] = item;

    onChange(temp);
  };

  const handleReplaceImage = (indexToReplace: number) => {
    // Click file input, but store reference to what we're replacing
    // For simplicity, we can delete the image first or just trigger file selector
    // and append. For direct replace, we can let them delete and add, or select file:
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  // Drag and Drop
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFiles = Array.from(e.dataTransfer.files) as File[];
    if (droppedFiles.length > 0) {
      addFilesToQueue(droppedFiles);
    }
  };

  // Status counters for uploading message
  const uploadingItems = uploadQueue.filter((q) => q.status === 'uploading');
  const pendingItems = uploadQueue.filter((q) => q.status === 'pending');
  const totalUploadingCount = uploadQueue.length;
  const completedUploadingCount = uploadQueue.filter((q) => q.status === 'success').length;

  return (
    <div className="space-y-4">
      {label && <label className="text-xs font-bold text-stone-600 block uppercase tracking-wider">{label}</label>}

      {/* Uploading Progress Notification Banner */}
      {totalUploadingCount > 0 && (
        <div className="bg-[#14291D]/5 border-2 border-[#C5A059]/40 p-3.5 rounded-2xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 animate-pulse">
          <div className="flex items-center gap-2">
            <RefreshCw className="w-4 h-4 text-[#C5A059] animate-spin" />
            <span className="text-xs font-bold text-[#14291D]">
              Uploading images ({completedUploadingCount}/{totalUploadingCount})... Please wait.
            </span>
          </div>
          <div className="text-[11px] font-bold text-stone-500">
            Do not save the form until uploads finish.
          </div>
        </div>
      )}

      {/* Drag & Drop Main Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed p-6 rounded-2xl text-center transition-all cursor-pointer select-none flex flex-col items-center justify-center min-h-[140px] ${
          isDragging
            ? 'border-[#C5A059] bg-[#C5A059]/5 scale-[0.99]'
            : 'border-stone-200 hover:border-stone-300 hover:bg-stone-50'
        }`}
        id="drag-and-drop-zone"
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileSelection}
          multiple={multiple}
          accept=".jpg,.jpeg,.png,.webp"
          className="hidden"
          id="native-file-picker"
        />
        <div className="p-3 bg-stone-100 rounded-full mb-3 text-[#14291D]">
          <Upload className="w-5 h-5" />
        </div>
        <p className="text-xs font-bold text-stone-700">
          Upload from Device
        </p>
        <p className="text-[10px] font-semibold text-stone-400 mt-1">
          Supports JPG, JPEG, PNG, WEBP (Max {maxSizeMB}MB)
        </p>
      </div>

      {/* Upload Queue States (Success/Pending/Failed/Retry) */}
      {uploadQueue.length > 0 && (
        <div className="space-y-2 bg-stone-50 p-4 rounded-2xl border border-stone-200" id="upload-queue-container">
          <h4 className="text-[10px] font-bold text-stone-400 uppercase tracking-wider mb-2">Upload Queue</h4>
          {uploadQueue.map((q) => (
            <div
              key={q.id}
              className={`flex items-center justify-between p-2.5 rounded-xl text-xs ${
                q.status === 'failed'
                  ? 'bg-red-50 border border-red-100 text-red-700'
                  : 'bg-white border border-stone-100 text-stone-800'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <div className="w-8 h-8 rounded bg-stone-100 overflow-hidden flex-shrink-0 flex items-center justify-center text-[10px] font-bold text-stone-400 border">
                  Img
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-bold truncate text-[11px]">{q.file.name}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    {q.status === 'uploading' && (
                      <span className="text-[9px] font-bold text-[#C5A059] flex items-center gap-1">
                        <RefreshCw className="w-2.5 h-2.5 animate-spin" /> Uploading...
                      </span>
                    )}
                    {q.status === 'success' && (
                      <span className="text-[9px] font-bold text-green-600">✓ Completed</span>
                    )}
                    {q.status === 'failed' && (
                      <span className="text-[9px] font-semibold flex items-center gap-1 text-red-600">
                        <AlertCircle className="w-3 h-3" /> Error: {q.error}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Retry & Close Actions */}
              <div className="flex items-center gap-1.5 ml-3 flex-shrink-0">
                {q.status === 'failed' && (
                  <button
                    type="button"
                    onClick={() => handleRetry(q.id)}
                    className="px-2.5 py-1 text-[10px] font-bold bg-red-600 hover:bg-red-700 text-white rounded-lg shadow-sm transition-all cursor-pointer"
                  >
                    Retry
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleRemoveQueueItem(q.id)}
                  className="p-1 text-stone-400 hover:text-stone-600 rounded-lg"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Visual Image Grid & Gallery Controls */}
      {imageList.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">
            {multiple ? `Uploaded Gallery (${imageList.length} images)` : 'Selected Image'}
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {imageList.map((url, index) => (
              <div
                key={`${url}-${index}`}
                className="group relative bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-sm aspect-video sm:aspect-square flex flex-col justify-between"
              >
                {/* Thumbnail Image */}
                <img
                  src={url}
                  alt={`${label} Preview ${index + 1}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover absolute inset-0 z-0 bg-stone-50"
                />

                {/* Overlaid Controls */}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity z-10 flex flex-col justify-between p-2">
                  <div className="flex justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => window.open(url, '_blank')}
                      title="Open full image"
                      className="p-1.5 bg-white/90 rounded-lg text-stone-700 hover:bg-white transition-all cursor-pointer shadow"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteImage(index)}
                      title="Delete image"
                      className="p-1.5 bg-red-600/95 rounded-lg text-white hover:bg-red-600 transition-all cursor-pointer shadow"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {multiple && (
                    <div className="flex justify-between items-center bg-black/60 px-2 py-1 rounded-lg">
                      <span className="text-[9px] font-bold text-white">Order: #{index + 1}</span>
                      <div className="flex gap-1">
                        <button
                          type="button"
                          disabled={index === 0}
                          onClick={() => handleMoveImage(index, 'left')}
                          className="p-1 rounded text-white disabled:opacity-40 hover:bg-white/20 transition-all cursor-pointer"
                        >
                          <ArrowLeft className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          disabled={index === imageList.length - 1}
                          onClick={() => handleMoveImage(index, 'right')}
                          className="p-1 rounded text-white disabled:opacity-40 hover:bg-white/20 transition-all cursor-pointer"
                        >
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Quick Info Badge on Idle */}
                {!multiple && (
                  <span className="absolute bottom-1.5 left-1.5 px-2 py-0.5 bg-[#14291D]/80 backdrop-blur-sm text-[#FAF8F5] text-[8px] font-bold uppercase rounded-md tracking-wider z-10 shadow border border-[#C5A059]/40">
                    Main Image
                  </span>
                )}
                {multiple && index === 0 && (
                  <span className="absolute bottom-1.5 left-1.5 px-2 py-0.5 bg-amber-500/90 backdrop-blur-sm text-white text-[8px] font-bold uppercase rounded-md tracking-wider z-10 shadow border border-amber-300">
                    Primary Gallery Item
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
