import React, { useState, useRef } from 'react';
import { UploadCloud, File, AlertCircle, X, Loader2 } from 'lucide-react';
import { api } from '../lib/axios';

interface FileUploadProps {
  onUploadSuccess: (url: string) => void;
  maxSizeMB?: number;
  label?: string;
  accept?: string;
}

export function FileUpload({
  onUploadSuccess,
  maxSizeMB = 10,
  label = "Upload files (Images, PDFs, Sheets)",
  accept
}: FileUploadProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploadedFile, setUploadedFile] = useState<{ name: string; size: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const upload = async (file: File) => {
    // Validate size
    if (file.size > maxSizeMB * 1024 * 1024) {
      setError(`File size exceeds limit of ${maxSizeMB}MB`);
      return;
    }

    setError(null);
    setLoading(true);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await api.post('/files/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      const { url } = response.data.data;
      onUploadSuccess(url);
      setUploadedFile({ name: file.name, size: file.size });

      // Generate local preview if it's an image
      if (file.type.startsWith('image/')) {
        setPreview(url);
      } else {
        setPreview(null);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to upload file');
    } finally {
      setLoading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      upload(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      upload(e.target.files[0]);
    }
  };

  const clearFile = () => {
    setPreview(null);
    setUploadedFile(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-3">
      <label className="text-xs font-semibold text-zinc-300 uppercase tracking-wider block">
        {label}
      </label>

      {error && (
        <div className="flex items-center space-x-2 bg-red-500/10 border border-red-500/25 text-red-400 p-3 rounded-xl text-xs">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {!uploadedFile && !loading ? (
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-8 text-center flex flex-col items-center justify-center space-y-3 cursor-pointer transition select-none ${
            isDragActive 
              ? 'border-violet-500 bg-violet-500/5' 
              : 'border-[#18181b] hover:border-violet-500/50 hover:bg-[#0c0c0e]/50 bg-[#0c0c0e]'
          }`}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept={accept}
            className="hidden"
          />
          <div className="p-3 bg-[#18181b] rounded-xl border border-[#27272a] text-zinc-400 group-hover:text-white transition">
            <UploadCloud className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-semibold text-white">Click to upload or drag & drop</p>
            <p className="text-xs text-zinc-500 mt-1">Maximum file size {maxSizeMB}MB</p>
          </div>
        </div>
      ) : (
        <div className="relative bg-[#0c0c0e] border border-[#18181b] p-4 rounded-2xl flex items-center justify-between gap-4">
          <div className="flex items-center space-x-3 min-w-0">
            {preview ? (
              <img
                src={preview}
                alt="Upload preview"
                className="w-12 h-12 rounded-lg object-cover border border-[#18181b] shrink-0"
              />
            ) : (
              <div className="w-12 h-12 rounded-lg bg-zinc-800 flex items-center justify-center text-zinc-400 border border-[#18181b] shrink-0">
                <File className="w-6 h-6" />
              </div>
            )}
            
            <div className="min-w-0">
              {loading ? (
                <div className="flex items-center space-x-2">
                  <Loader2 className="w-4 h-4 animate-spin text-violet-400" />
                  <span className="text-xs text-zinc-400">Uploading file...</span>
                </div>
              ) : (
                <>
                  <p className="text-sm font-semibold text-white truncate">
                    {uploadedFile?.name}
                  </p>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    {uploadedFile ? `${(uploadedFile.size / (1024 * 1024)).toFixed(2)} MB` : ''}
                  </p>
                </>
              )}
            </div>
          </div>

          <button
            onClick={clearFile}
            className="p-1 hover:bg-[#18181b] text-zinc-400 hover:text-white rounded-lg transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
