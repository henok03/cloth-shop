// src/admin.jsx
import React, { useCallback, useRef, useState } from 'react';
import { supabase } from './supabaseClient';

// Name of the Supabase Storage bucket images get uploaded to.
// Create this bucket in your Supabase dashboard (Storage → New bucket)
// and mark it "Public" so the returned URLs are viewable on the site.
const STORAGE_BUCKET = 'properties';

const GlobalStyle = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Anton&family=Archivo:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap');

    .cu-admin-root {
      --blood: #E4002B;
      --gold: #C9A227;
      --tag-ink: #0B0B0C;
      --bg: #0B0B0C; --fg: #F3EFE6; --muted: #8A8A87;
      --surface: #1C1C1E; --surface-2: #17171a;
      --line: rgba(243,239,230,0.12);
      font-family: 'Archivo', sans-serif;
      min-height: 100vh; width: 100%;
      background: var(--bg); color: var(--fg);
      padding: clamp(24px, 5vw, 64px) clamp(16px, 5vw, 32px);
    }
    .cu-admin-root * { box-sizing: border-box; }
    .cu-display { font-family: 'Anton', sans-serif; text-transform: uppercase; letter-spacing: 0.01em; }
    .cu-mono { font-family: 'JetBrains Mono', monospace; }

    .cu-admin-wrap { max-width: 640px; margin: 0 auto; }
    .cu-admin-back {
      display: inline-flex; align-items: center; gap: 6px; color: var(--muted); text-decoration: none;
      font-family: 'JetBrains Mono', monospace; font-size: 12px; letter-spacing: 0.06em; margin-bottom: 28px;
      transition: color 0.15s ease;
    }
    .cu-admin-back:hover { color: var(--fg); }

    .cu-admin-head { margin-bottom: 28px; }
    .cu-admin-eyebrow {
      font-family: 'JetBrains Mono', monospace; font-size: 12px; letter-spacing: 0.18em;
      color: var(--gold); margin: 0 0 12px; display: flex; align-items: center; gap: 10px;
    }
    .cu-admin-eyebrow::before { content: ''; width: 24px; height: 1px; background: var(--gold); }
    .cu-admin-head h1 { font-size: clamp(28px, 5vw, 40px); margin: 0; }

    .cu-admin-card { background: var(--surface); border: 1px solid var(--line); padding: clamp(20px, 4vw, 32px); }

    .cu-field { margin-bottom: 20px; }
    .cu-field label {
      display: block; font-family: 'JetBrains Mono', monospace; font-size: 11px; letter-spacing: 0.1em;
      color: var(--muted); text-transform: uppercase; margin-bottom: 8px;
    }
    .cu-field input, .cu-field textarea {
      width: 100%; background: var(--bg); border: 1px solid var(--line); color: var(--fg);
      font-family: 'Archivo', sans-serif; font-size: 15px; padding: 12px 14px; outline: none;
      transition: border-color 0.15s ease;
    }
    .cu-field input:focus, .cu-field textarea:focus { border-color: var(--gold); }
    .cu-field textarea { resize: vertical; min-height: 100px; }
    .cu-row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    @media (max-width: 520px) { .cu-row-2 { grid-template-columns: 1fr; } }

    /* dropzone */
    .cu-dropzone {
      position: relative; border: 1.5px dashed var(--line); background: var(--bg);
      padding: 28px 20px; text-align: center; cursor: pointer;
      transition: border-color 0.15s ease, background 0.15s ease;
    }
    .cu-dropzone:hover { border-color: var(--muted); }
    .cu-dropzone.cu-dragging { border-color: var(--gold); background: color-mix(in srgb, var(--gold) 8%, var(--bg)); }
    .cu-dropzone-icon { color: var(--muted); margin-bottom: 10px; }
    .cu-dropzone.cu-dragging .cu-dropzone-icon { color: var(--gold); }
    .cu-dropzone p { margin: 0; font-size: 14px; color: var(--fg); }
    .cu-dropzone span { display: block; font-size: 12px; color: var(--muted); margin-top: 4px; }
    .cu-dropzone input[type="file"] { display: none; }

    .cu-preview { position: relative; }
    .cu-preview img {
      width: 100%; max-height: 260px; object-fit: cover; display: block; border: 1px solid var(--line);
    }
    .cu-preview-overlay {
      position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; gap: 10px;
      background: rgba(11,11,12,0.55); opacity: 0; transition: opacity 0.15s ease;
    }
    .cu-preview:hover .cu-preview-overlay { opacity: 1; }
    .cu-preview-btn {
      font-family: 'JetBrains Mono', monospace; font-size: 12px; font-weight: 600; letter-spacing: 0.05em;
      color: var(--tag-ink); background: var(--gold); border: none; padding: 9px 16px; cursor: pointer;
      text-transform: uppercase;
    }
    .cu-preview-btn.cu-danger { background: var(--blood); color: #fff; }
    .cu-upload-progress {
      font-family: 'JetBrains Mono', monospace; font-size: 12px; color: var(--gold); margin-top: 10px;
    }
    .cu-upload-error { font-family: 'JetBrains Mono', monospace; font-size: 12px; color: var(--blood); margin-top: 10px; }

    .cu-url-toggle {
      background: none; border: none; color: var(--muted); font-size: 12px; text-decoration: underline;
      cursor: pointer; padding: 10px 0 0; font-family: 'Archivo', sans-serif;
    }
    .cu-url-toggle:hover { color: var(--fg); }

    .cu-submit {
      font-family: 'JetBrains Mono', monospace; font-size: 13px; font-weight: 600; letter-spacing: 0.06em;
      color: var(--tag-ink); background: var(--gold); border: none; padding: 15px 28px;
      cursor: pointer; text-transform: uppercase; transition: transform 0.15s ease, background 0.15s ease;
      width: 100%; margin-top: 4px;
    }
    .cu-submit:hover { background: #E0BC3E; transform: translateY(-2px); }
    .cu-submit:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }

    .cu-toast {
      position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%);
      font-family: 'JetBrains Mono', monospace; font-size: 13px; padding: 12px 20px;
      background: var(--surface); border: 1px solid var(--line); z-index: 50;
      display: flex; align-items: center; gap: 10px;
    }
    .cu-toast.cu-ok { border-color: var(--gold); color: var(--gold); }
    .cu-toast.cu-fail { border-color: var(--blood); color: var(--blood); }
  `}</style>
);

function UploadIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M12 15V3M12 3l-4 4M12 3l4 4" />
      <path d="M3 15v3a3 3 0 0 0 3 3h12a3 3 0 0 0 3-3v-3" />
    </svg>
  );
}

const initialForm = { title: '', description: '', price: '', imageUrl: '' };

export default function Admin() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [showUrlField, setShowUrlField] = useState(false);
  const [toast, setToast] = useState(null); // { type: 'ok' | 'fail', text }
  const fileInputRef = useRef(null);

  const setField = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const uploadFile = useCallback(async (file) => {
    if (!file || !file.type.startsWith('image/')) {
      setUploadError('Please drop an image file.');
      return;
    }
    setUploadError('');
    setUploading(true);

    const ext = file.name.split('.').pop();
    const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

    const { error: uploadErr } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(path, file);

    if (uploadErr) {
      setUploading(false);
      setUploadError("Upload failed: " + uploadErr.message);
      return;
    }

    const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path);
    setForm((f) => ({ ...f, imageUrl: data.publicUrl }));
    setUploading(false);
  }, []);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) uploadFile(file);
  };

  const handleFileInput = (e) => {
    const file = e.target.files?.[0];
    if (file) uploadFile(file);
  };

  const clearImage = () => setForm((f) => ({ ...f, imageUrl: '' }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase.from('properties').insert([
      {
        title: form.title,
        description: form.description,
        price: parseFloat(form.price),
        image_url: form.imageUrl,
      },
    ]);

    setLoading(false);

    if (error) {
      setToast({ type: 'fail', text: 'Error adding property: ' + error.message });
    } else {
      setToast({ type: 'ok', text: 'Property added successfully' });
      setForm(initialForm);
      setShowUrlField(false);
    }
    setTimeout(() => setToast(null), 3500);
  };

  return (
    <div className="cu-admin-root">
      <GlobalStyle />
      <div className="cu-admin-wrap">
        <a className="cu-admin-back" href="/">← Back to shop</a>

        <div className="cu-admin-head">
          <p className="cu-admin-eyebrow">ADMIN</p>
          <h1 className="cu-display">Add a new property</h1>
        </div>

        <form className="cu-admin-card" onSubmit={handleSubmit}>
          <div className="cu-field">
            <label htmlFor="title">Title</label>
            <input
              id="title"
              type="text"
              placeholder="Property title"
              value={form.title}
              onChange={setField('title')}
              required
            />
          </div>

          <div className="cu-field">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              placeholder="Property description"
              value={form.description}
              onChange={setField('description')}
              required
            />
          </div>

          <div className="cu-row-2">
            <div className="cu-field">
              <label htmlFor="price">Price ($)</label>
              <input
                id="price"
                type="number"
                placeholder="0"
                value={form.price}
                onChange={setField('price')}
                required
                min="0"
                step="0.01"
              />
            </div>
          </div>

          <div className="cu-field">
            <label>Image</label>

            {form.imageUrl ? (
              <div className="cu-preview">
                <img src={form.imageUrl} alt="Property preview" />
                <div className="cu-preview-overlay">
                  <button
                    type="button"
                    className="cu-preview-btn"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Replace
                  </button>
                  <button
                    type="button"
                    className="cu-preview-btn cu-danger"
                    onClick={clearImage}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              <div
                className={`cu-dropzone${dragging ? ' cu-dragging' : ''}`}
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
              >
                <div className="cu-dropzone-icon"><UploadIcon /></div>
                <p>{uploading ? 'Uploading…' : 'Drag an image here, or click to browse'}</p>
                <span>JPG, PNG, or WEBP</span>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileInput}
              style={{ display: 'none' }}
            />

            {uploadError && <p className="cu-upload-error">{uploadError}</p>}

            {!form.imageUrl && (
              <button
                type="button"
                className="cu-url-toggle"
                onClick={() => setShowUrlField((s) => !s)}
              >
                {showUrlField ? 'Hide' : 'Or paste an image URL instead'}
              </button>
            )}

            {showUrlField && !form.imageUrl && (
              <div className="cu-field" style={{ marginTop: 12, marginBottom: 0 }}>
                <input
                  type="text"
                  placeholder="https://example.com/image.jpg"
                  value={form.imageUrl}
                  onChange={setField('imageUrl')}
                />
              </div>
            )}
          </div>

          <button className="cu-submit" type="submit" disabled={loading || uploading}>
            {loading ? 'Adding…' : 'Add property'}
          </button>
        </form>
      </div>

      {toast && (
        <div className={`cu-toast ${toast.type === 'ok' ? 'cu-ok' : 'cu-fail'}`}>
          {toast.text}
        </div>
      )}
    </div>
  );
}