import React, { useState, useRef } from 'react';
import { Upload, Camera, Image as ImageIcon, Link as LinkIcon, Check, X, AlertCircle } from 'lucide-react';
import api from '../services/api';

export default function ImageUploadModal({
  isOpen,
  onClose,
  targetType = 'product', // 'product' or 'banner'
  productId = null,
  onUploadSuccess,
  currentImage = '',
}) {
  if (!isOpen) return null;

  const [uploadMode, setUploadMode] = useState('file'); // 'file', 'url', 'camera'
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(currentImage || '');
  const [customUrl, setCustomUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Please select an image file (JPEG, PNG, WEBP, SVG)');
        return;
      }
      setSelectedFile(file);
      setError('');
      const reader = new FileReader();
      reader.onload = () => setPreviewUrl(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setUploading(true);

    try {
      if (uploadMode === 'file') {
        if (!selectedFile) {
          setError('Please select an image file first.');
          setUploading(false);
          return;
        }

        const formData = new FormData();
        formData.append('image', selectedFile);
        if (productId) formData.append('productId', productId);

        const endpoint = targetType === 'banner' ? '/upload/banner' : '/upload/product';
        const res = await api.post(endpoint, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });

        if (res.data.success) {
          const finalUrl = res.data.imageUrl || res.data.bannerUrl;
          setSuccess('Image uploaded and linked successfully!');
          setTimeout(() => {
            onUploadSuccess && onUploadSuccess(finalUrl, res.data);
            onClose();
          }, 800);
        }
      } else if (uploadMode === 'url') {
        if (!customUrl.trim()) {
          setError('Please enter a valid Image URL.');
          setUploading(false);
          return;
        }

        // If product, update directly
        if (productId) {
          await api.put(`/products/${productId}`, { image: customUrl.trim() });
        }

        setSuccess('Image URL applied successfully!');
        setTimeout(() => {
          onUploadSuccess && onUploadSuccess(customUrl.trim());
          onClose();
        }, 800);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error uploading image');
    } finally {
      setUploading(false);
    }
  };

  // Sample quick gallery of high-converting grocery images
  const sampleGroceryGallery = [
    { name: 'Basmati Rice', url: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80' },
    { name: 'Yellow Toor Dal', url: 'https://images.unsplash.com/photo-1585994192701-f2f2cf58adfd?auto=format&fit=crop&w=600&q=80' },
    { name: 'Sunflower Oil', url: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=600&q=80' },
    { name: 'Desi Cow Ghee', url: 'https://images.unsplash.com/photo-1631451095765-2c91616fc9e6?auto=format&fit=crop&w=600&q=80' },
    { name: 'Farm Fresh Tomatoes', url: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80' },
    { name: 'Red Onions', url: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=600&q=80' },
    { name: 'Royal Apples', url: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=600&q=80' },
    { name: 'Pure Farm Milk', url: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=600&q=80' },
    { name: 'Aromatic Spices', url: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=600&q=80' },
    { name: 'Supermarket Promo Banner', url: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=80' },
  ];

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 text-gray-900 space-y-4 animate-in zoom-in-95">
        <div className="flex justify-between items-center pb-3 border-b border-gray-100">
          <div>
            <h3 className="font-extrabold text-base text-gray-900 flex items-center gap-2">
              <Upload className="w-5 h-5 text-[#2874f0]" />
              Upload Real {targetType === 'banner' ? 'Offer Banner' : 'Product Image'}
            </h3>
            <p className="text-xs text-gray-500">
              Upload local JPG/PNG image files from your computer or pick from the grocery photo gallery.
            </p>
          </div>
          <button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex bg-gray-100 p-1 rounded-xl text-xs font-bold">
          <button
            type="button"
            onClick={() => setUploadMode('file')}
            className={`flex-1 py-1.5 rounded-lg transition ${
              uploadMode === 'file' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600'
            }`}
          >
            Upload File
          </button>
          <button
            type="button"
            onClick={() => setUploadMode('url')}
            className={`flex-1 py-1.5 rounded-lg transition ${
              uploadMode === 'url' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600'
            }`}
          >
            Web URL / Gallery
          </button>
        </div>

        {error && (
          <div className="p-2.5 rounded-lg bg-red-50 text-red-700 text-xs font-semibold flex items-center gap-2 border border-red-200">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold flex items-center gap-2 border border-emerald-200">
            <Check className="w-4 h-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {/* Live Preview Area */}
        <div className="flex flex-col items-center justify-center p-4 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
          {previewUrl ? (
            <div className="relative group">
              <img
                src={previewUrl}
                alt="Preview"
                className="max-h-40 max-w-full rounded-lg object-contain shadow-sm border bg-white"
                onError={(e) => {
                  e.target.src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80';
                }}
              />
              <button
                type="button"
                onClick={() => {
                  setPreviewUrl('');
                  setSelectedFile(null);
                  setCustomUrl('');
                }}
                className="absolute -top-2 -right-2 p-1 bg-red-600 text-white rounded-full shadow hover:bg-red-700"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="flex flex-col items-center justify-center py-6 cursor-pointer text-gray-400 hover:text-blue-600 transition"
            >
              <ImageIcon className="w-12 h-12 mb-2" />
              <span className="text-xs font-bold text-gray-700">Click to choose image file</span>
              <span className="text-[10px] text-gray-400">JPG, PNG, WEBP up to 10MB</span>
            </div>
          )}
        </div>

        {uploadMode === 'file' ? (
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-2 bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded-xl text-xs font-bold text-gray-800 transition flex items-center justify-center gap-2"
            >
              <Upload className="w-4 h-4 text-gray-600" />
              <span>{selectedFile ? `Selected: ${selectedFile.name}` : 'Browse Local Image File'}</span>
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">Enter Direct Image URL</label>
              <input
                type="url"
                placeholder="https://example.com/product.jpg"
                value={customUrl}
                onChange={(e) => {
                  setCustomUrl(e.target.value);
                  setPreviewUrl(e.target.value);
                }}
                className="w-full border rounded-xl p-2 text-xs focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <span className="text-[11px] font-bold text-gray-500 uppercase block mb-1.5">
                Quick Gallery - Pick Real Grocery Photo:
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 max-h-32 overflow-y-auto pr-1">
                {sampleGroceryGallery.map((img) => (
                  <button
                    key={img.name}
                    type="button"
                    onClick={() => {
                      setCustomUrl(img.url);
                      setPreviewUrl(img.url);
                    }}
                    className="p-1 border rounded bg-white hover:border-blue-500 transition text-[10px] font-medium text-gray-700 truncate"
                  >
                    {img.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Submit Actions */}
        <div className="flex gap-2 pt-2 border-t">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 bg-gray-200 hover:bg-gray-300 rounded-xl text-xs font-bold text-gray-800"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleUploadSubmit}
            disabled={uploading || (!selectedFile && !customUrl && !previewUrl)}
            className="flex-1 py-2.5 bg-[#2874f0] hover:bg-blue-700 text-white rounded-xl text-xs font-extrabold uppercase tracking-wider transition disabled:opacity-50"
          >
            {uploading ? 'Uploading...' : 'Save & Link Image'}
          </button>
        </div>
      </div>
    </div>
  );
}
