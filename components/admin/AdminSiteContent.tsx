"use client";

import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Plus, Trash2, Upload, Loader2, Check, X, RefreshCw,
  Image as ImageIcon, Video, MapPin, ChevronDown, Search,
  ToggleLeft, ToggleRight, Save
} from 'lucide-react';

// ─── Types ───────────────────────────────────────────────────────────────────

interface SuperHeroBanner {
  id: string;
  eventName: string;
  venueName: string;
  mediaUrl: string;
  heading?: string;
  subtitle?: string;
  dates?: string;
  buttonLabel?: string;
  buttonLink?: string;
  highlights: string[];
}

interface HeroBanner {
  id: string;
  title: string;
  description: string;
  image: string;
  buttonLabel: string;
  buttonLink: string;
  enabled: boolean;
  type: 'hero';
}

interface AdWidget {
  title: string;
  description: string;
  image: string;
  buttonLabel: string;
  buttonLink: string;
  enabled: boolean;
}

interface SiteContentData {
  superHero: SuperHeroBanner[];
  hero: HeroBanner[];
  ad: AdWidget | null;
}

type Tab = 'superHero' | 'hero' | 'ad';

// ─── Upload helper ───────────────────────────────────────────────────────────

async function uploadToR2(file: File): Promise<string> {
  const formData = new FormData();
  formData.append('file', file);
  const res = await fetch('/api/admin/upload', { method: 'POST', body: formData });
  const data = await res.json();
  if (!data.success) throw new Error(data.error || 'Upload failed');
  return data.url as string;
}

// ─── Main component ──────────────────────────────────────────────────────────

export default function AdminSiteContent() {
  const [data, setData] = useState<SiteContentData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('superHero');

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/site-content');
      const json = await res.json();
      if (json.success) {
        setData(json.data);
      } else {
        setError(json.error || 'Failed to load');
      }
    } catch {
      setError('Network error');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const saveSection = async (key: Tab, sectionData: any) => {
    const res = await fetch('/api/admin/site-content', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key, data: sectionData }),
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.error || 'Save failed');
    await load();
  };

  if (isLoading && !data) {
    return <div className="py-10 text-center text-gray-500">Loading site content...</div>;
  }

  if (error && !data) {
    return (
      <div className="py-10 text-center">
        <p className="text-red-400 mb-4">{error}</p>
        <button onClick={load} className="bg-[#4ade80] text-black px-4 py-2 rounded-lg font-bold">
          Retry
        </button>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white">Site Content</h1>
          <p className="text-gray-500 text-sm mt-1">Manage homepage banners and ad widget</p>
        </div>
        <button
          onClick={load}
          className="p-2 rounded-lg bg-[#1a1a1a] text-gray-400 hover:text-white self-start sm:self-auto"
          aria-label="Refresh"
        >
          <RefreshCw className={`w-4 h-4 md:w-5 md:h-5 ${isLoading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 mb-6 overflow-x-auto scrollbar-hide">
        <TabButton active={activeTab === 'superHero'} onClick={() => setActiveTab('superHero')}>
          Super Hero ({data.superHero.length})
        </TabButton>
        <TabButton active={activeTab === 'hero'} onClick={() => setActiveTab('hero')}>
          Hero / Featured ({data.hero.length})
        </TabButton>
        <TabButton active={activeTab === 'ad'} onClick={() => setActiveTab('ad')}>
          Ad Widget
        </TabButton>
      </div>

      {activeTab === 'superHero' && (
        <SuperHeroSection
          banners={data.superHero}
          onSave={async (banners) => saveSection('superHero', banners)}
        />
      )}

      {activeTab === 'hero' && (
        <HeroSection
          banners={data.hero}
          onSave={async (banners) => saveSection('hero', banners)}
        />
      )}

      {activeTab === 'ad' && (
        <AdSection
          ad={data.ad}
          onSave={async (ad) => saveSection('ad', ad)}
        />
      )}
    </div>
  );
}

// ─── Tab button ──────────────────────────────────────────────────────────────

function TabButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded-lg text-sm font-bold whitespace-nowrap transition-colors ${
        active ? 'bg-[#4ade80] text-black' : 'bg-[#1a1a1a] text-gray-400 hover:text-white'
      }`}
    >
      {children}
    </button>
  );
}

// ─── Venue picker (searchable dropdown + create new) ─────────────────────────

interface VenueOption { _id: string; name: string; location: string; slug: string }

function VenuePicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (venueName: string) => void;
}) {
  const [venues, setVenues] = useState<VenueOption[]>([]);
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [newCapacity, setNewCapacity] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/venues')
      .then((r) => r.json())
      .then((d) => { if (d.success) setVenues(d.data); })
      .catch(() => {});
  }, []);

  const filtered = useMemo(() => {
    if (!query.trim()) return venues.slice(0, 10);
    const q = query.toLowerCase();
    return venues
      .filter((v) => v.name.toLowerCase().includes(q) || v.location.toLowerCase().includes(q))
      .slice(0, 10);
  }, [venues, query]);

  const createVenue = async () => {
    if (!newName.trim() || !newLocation.trim()) {
      setCreateError('Name and location are required');
      return;
    }
    setIsSubmitting(true);
    setCreateError(null);
    try {
      const res = await fetch('/api/venues', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newName.trim(),
          location: newLocation.trim(),
          capacity: newCapacity ? parseInt(newCapacity) : 0,
        }),
      });
      const json = await res.json();
      if (json.success) {
        const createdName = json.data.name;
        onChange(createdName);
        setIsCreating(false);
        setNewName('');
        setNewLocation('');
        setNewCapacity('');
        setQuery('');
        setIsOpen(false);
        // Refresh the venue list
        const listRes = await fetch('/api/venues');
        const listJson = await listRes.json();
        if (listJson.success) setVenues(listJson.data);
      } else {
        setCreateError(json.error || 'Failed to create venue');
      }
    } catch {
      setCreateError('Network error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative">
      {!isCreating ? (
        <>
          <div
            onClick={() => setIsOpen(!isOpen)}
            className="w-full bg-[#141414] text-white text-sm rounded-lg px-3 py-2.5 border border-white/10 cursor-pointer flex items-center justify-between"
          >
            <span className={value ? 'text-white' : 'text-gray-500'}>
              {value || 'Search venue...'}
            </span>
            <ChevronDown className="w-4 h-4 text-gray-500" />
          </div>

          {isOpen && (
            <div className="absolute top-full left-0 w-full mt-2 bg-[#1a1a1a] border border-white/10 rounded-lg shadow-2xl overflow-hidden z-[300]">
              <div className="p-2 border-b border-white/5 relative">
                <input
                  type="text"
                  autoFocus
                  placeholder="Type to search venues..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full bg-[#0f0f0f] text-white text-sm rounded-lg pl-8 pr-3 py-2 focus:outline-none"
                />
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-3.5 h-3.5" />
              </div>

              <div className="max-h-48 overflow-y-auto">
                {filtered.length > 0 ? (
                  filtered.map((v) => (
                    <button
                      key={v._id}
                      type="button"
                      onClick={() => { onChange(v.name); setIsOpen(false); setQuery(''); }}
                      className="w-full text-left px-3 py-2 text-sm hover:bg-[#4ade80]/10 transition-colors"
                    >
                      <div className="text-white font-medium truncate">{v.name}</div>
                      <div className="text-gray-500 text-xs truncate flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {v.location}
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="px-3 py-4 text-center text-gray-500 text-xs">No venues found</div>
                )}
              </div>

              <div className="p-2 border-t border-white/5 bg-[#141414]">
                <button
                  type="button"
                  onClick={() => { setIsCreating(true); setIsOpen(false); }}
                  className="w-full text-left px-3 py-2 text-sm text-[#4ade80] font-bold hover:bg-[#4ade80]/10 rounded-lg transition-colors"
                >
                  + Create new venue
                </button>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="bg-[#141414] rounded-lg border border-white/10 p-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-white">Create new venue</span>
            <button
              type="button"
              onClick={() => { setIsCreating(false); setCreateError(null); }}
              className="text-gray-500 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <input
            type="text"
            placeholder="Venue name (required)"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            maxLength={50}
            className="w-full bg-[#0f0f0f] text-white text-sm rounded-lg px-3 py-2 focus:outline-none border border-transparent focus:border-white/10"
          />
          <input
            type="text"
            placeholder="Location (required)"
            value={newLocation}
            onChange={(e) => setNewLocation(e.target.value)}
            maxLength={100}
            className="w-full bg-[#0f0f0f] text-white text-sm rounded-lg px-3 py-2 focus:outline-none border border-transparent focus:border-white/10"
          />
          {/* Capacity — ~ prefix to signal approximate */}
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm pointer-events-none">~</span>
            <input
              type="number"
              placeholder="Capacity (optional)"
              value={newCapacity}
              onChange={(e) => setNewCapacity(e.target.value)}
              className="w-full bg-[#0f0f0f] text-white text-sm rounded-lg pl-7 pr-3 py-2 focus:outline-none border border-transparent focus:border-white/10"
            />
          </div>
          {createError && <p className="text-red-400 text-xs">{createError}</p>}
          <button
            type="button"
            onClick={createVenue}
            disabled={isSubmitting}
            className="w-full bg-[#4ade80] text-black text-sm font-bold py-2 rounded-lg hover:bg-green-400 disabled:opacity-50"
          >
            {isSubmitting ? 'Creating...' : 'Create & Select'}
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Media upload field ──────────────────────────────────────────────────────

function MediaUploadField({
  label,
  value,
  onChange,
  accept = 'image/*,video/*',
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  accept?: string;
}) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const onFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    setUploadError(null);
    try {
      const url = await uploadToR2(file);
      onChange(url);
    } catch (err: any) {
      setUploadError(err.message || 'Upload failed');
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="min-w-0">
      <label className="text-xs font-bold text-gray-400 block mb-1.5">{label}</label>
      <div className="flex items-center gap-3 min-w-0">
        {value && (
          <div className="w-20 h-20 rounded-lg overflow-hidden bg-[#0f0f0f] border border-white/10 flex-shrink-0">
            {/\.(mp4|webm|mov)$/i.test(value) ? (
              <div className="w-full h-full flex items-center justify-center text-[#4ade80]">
                <Video className="w-5 h-5" />
              </div>
            ) : (
              <img src={value} alt="preview" className="w-full h-full object-cover" />
            )}
          </div>
        )}
        <div className="flex-1 min-w-0">
          <label
            className={`flex items-center justify-center gap-2 w-full px-3 py-2 rounded-lg text-sm font-medium cursor-pointer transition-colors ${
              isUploading
                ? 'bg-[#1a1a1a] text-gray-500 cursor-wait'
                : 'bg-[#1a1a1a] text-white hover:bg-[#2a2a2a] border border-white/10'
            }`}
          >
            {isUploading ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Uploading...</>
            ) : (
              <><Upload className="w-4 h-4" /> {value ? 'Replace' : 'Choose file'}</>
            )}
            <input
              type="file"
              accept={accept}
              onChange={onFileSelect}
              className="hidden"
              disabled={isUploading}
            />
          </label>
          {value && (
            <p className="text-[10px] text-gray-500 mt-1 truncate">{value}</p>
          )}
          {uploadError && (
            <p className="text-red-400 text-xs mt-1">{uploadError}</p>
          )}
        </div>
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="p-1.5 text-gray-500 hover:text-red-400 flex-shrink-0"
            title="Remove media"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}

// ─── SuperHero section ───────────────────────────────────────────────────────

function SuperHeroSection({
  banners,
  onSave,
}: {
  banners: SuperHeroBanner[];
  onSave: (banners: SuperHeroBanner[]) => Promise<void>;
}) {
  const [editing, setEditing] = useState<SuperHeroBanner | null>(null);
  const [isNew, setIsNew] = useState(false);

  const startNew = () => {
    setEditing({
      id: `sh_${Date.now()}`,
      eventName: '',
      venueName: '',
      mediaUrl: '',
      heading: '',
      subtitle: '',
      dates: '',
      buttonLabel: '',
      buttonLink: '',
      highlights: ['', '', '', ''],
    });
    setIsNew(true);
  };

  const startEdit = (banner: SuperHeroBanner) => {
    setEditing({ ...banner, highlights: [...banner.highlights, '', '', '', ''].slice(0, 4) });
    setIsNew(false);
  };

  const cancel = () => {
    setEditing(null);
    setIsNew(false);
  };

  const save = async () => {
    if (!editing) return;
    if (!editing.eventName || !editing.venueName || !editing.mediaUrl) {
      alert('Event name, venue, and main media are required');
      return;
    }
    // If a button label is set, require a link too
    if (editing.buttonLabel && editing.buttonLabel.trim() && !(editing.buttonLink && editing.buttonLink.trim())) {
      alert('Please add a button link when a button label is set');
      return;
    }
    const cleaned: SuperHeroBanner = {
      ...editing,
      highlights: editing.highlights.filter((h) => h && h.trim() !== ''),
    };
    const newBanners = isNew
      ? [...banners, cleaned]
      : banners.map((b) => (b.id === cleaned.id ? cleaned : b));
    await onSave(newBanners);
    cancel();
  };

  const remove = async (id: string) => {
    if (!confirm('Delete this super hero banner?')) return;
    await onSave(banners.filter((b) => b.id !== id));
  };

  return (
    <div>
      {!editing && (
        <button
          onClick={startNew}
          className="mb-4 flex items-center gap-2 bg-[#4ade80] text-black px-4 py-2 rounded-lg text-sm font-bold hover:bg-green-400"
        >
          <Plus className="w-4 h-4" /> New Super Hero Banner
        </button>
      )}

      {editing && (
        <div className="bg-[#141414] rounded-2xl border border-white/10 p-4 mb-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-white font-bold">{isNew ? 'New Banner' : 'Edit Banner'}</h3>
            <button onClick={cancel} className="text-gray-500 hover:text-white"><X className="w-4 h-4" /></button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-gray-400 block mb-1.5">Event name *</label>
              <input
                type="text"
                value={editing.eventName}
                onChange={(e) => setEditing({ ...editing, eventName: e.target.value })}
                placeholder="e.g. NBA Finals Game 7"
                className="w-full bg-[#0f0f0f] text-white text-sm rounded-lg px-3 py-2.5 border border-white/10 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 block mb-1.5">Event dates (optional)</label>
              <input
                type="text"
                value={editing.dates || ''}
                onChange={(e) => setEditing({ ...editing, dates: e.target.value })}
                placeholder="e.g. May 15 – May 17, 2026"
                className="w-full bg-[#0f0f0f] text-white text-sm rounded-lg px-3 py-2.5 border border-white/10 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-gray-400 block mb-1.5">Venue *</label>
            <VenuePicker
              value={editing.venueName}
              onChange={(v) => setEditing({ ...editing, venueName: v })}
            />
            <p className="text-[10px] text-gray-500 mt-1">
              Capacity and rating will update automatically from the venue page.
            </p>
          </div>

          <MediaUploadField
            label="Main media (image or video) *"
            value={editing.mediaUrl}
            onChange={(url) => setEditing({ ...editing, mediaUrl: url })}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-gray-400 block mb-1.5">Overlay heading (optional)</label>
              <input
                type="text"
                value={editing.heading || ''}
                onChange={(e) => setEditing({ ...editing, heading: e.target.value })}
                placeholder="e.g. FORMULA 1"
                className="w-full bg-[#0f0f0f] text-white text-sm rounded-lg px-3 py-2.5 border border-white/10 focus:outline-none"
              />
              <p className="text-[10px] text-gray-500 mt-1">Leave empty to hide heading and gradient.</p>
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 block mb-1.5">Overlay subtitle (optional)</label>
              <input
                type="text"
                value={editing.subtitle || ''}
                onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })}
                placeholder="e.g. Precision, Passion, Pure Speed"
                className="w-full bg-[#0f0f0f] text-white text-sm rounded-lg px-3 py-2.5 border border-white/10 focus:outline-none"
              />
            </div>
          </div>

          {/* Button on media overlay — optional */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-gray-400 block mb-1.5">Button label on media (optional)</label>
              <input
                type="text"
                value={editing.buttonLabel || ''}
                onChange={(e) => setEditing({ ...editing, buttonLabel: e.target.value })}
                placeholder="e.g. GET TICKETS"
                className="w-full bg-[#0f0f0f] text-white text-sm rounded-lg px-3 py-2.5 border border-white/10 focus:outline-none"
              />
              <p className="text-[10px] text-gray-500 mt-1">Shown below subtitle (or below heading if no subtitle).</p>
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 block mb-1.5">Button link (optional)</label>
              <input
                type="text"
                value={editing.buttonLink || ''}
                onChange={(e) => setEditing({ ...editing, buttonLink: e.target.value })}
                placeholder="/venue/..."
                className="w-full bg-[#0f0f0f] text-white text-sm rounded-lg px-3 py-2.5 border border-white/10 focus:outline-none"
              />
            </div>
          </div>

          {/* Highlights — full width on mobile so nothing overlaps */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            {[0, 1, 2, 3].map((idx) => (
              <MediaUploadField
                key={idx}
                label={`Highlight ${idx + 1} (optional)`}
                value={editing.highlights[idx] || ''}
                onChange={(url) => {
                  const next = [...editing.highlights];
                  next[idx] = url;
                  setEditing({ ...editing, highlights: next });
                }}
                accept="image/*"
              />
            ))}
          </div>

          <div className="flex gap-2 justify-end pt-2">
            <button onClick={cancel} className="px-4 py-2 rounded-lg bg-[#2a2a2a] text-white text-sm font-medium hover:bg-[#333]">
              Cancel
            </button>
            <button onClick={save} className="px-4 py-2 rounded-lg bg-[#4ade80] text-black text-sm font-bold hover:bg-green-400 flex items-center gap-2">
              <Save className="w-4 h-4" /> Save Banner
            </button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {banners.length === 0 ? (
          <div className="text-center py-12 bg-[#141414] rounded-2xl border border-white/5">
            <ImageIcon className="w-10 h-10 text-gray-600 mx-auto mb-3" />
            <p className="text-gray-500 text-sm">No super hero banners yet.</p>
          </div>
        ) : (
          banners.map((b) => (
            <div key={b.id} className="bg-[#141414] rounded-2xl border border-white/10 p-4 flex gap-4">
              <div className="w-32 h-24 rounded-lg overflow-hidden bg-black flex-shrink-0">
                {/\.(mp4|webm|mov)$/i.test(b.mediaUrl) ? (
                  <div className="w-full h-full flex items-center justify-center text-[#4ade80]"><Video className="w-6 h-6" /></div>
                ) : b.mediaUrl ? (
                  <img src={b.mediaUrl} alt={b.eventName} className="w-full h-full object-cover" />
                ) : null}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-white font-bold text-sm truncate">{b.eventName}</h4>
                <p className="text-gray-400 text-xs truncate mt-0.5">{b.venueName}{b.dates ? ` · ${b.dates}` : ''}</p>
                {b.heading && <p className="text-[#4ade80] text-xs mt-1">Heading: {b.heading}</p>}
                <p className="text-gray-600 text-xs mt-1">{b.highlights.filter(Boolean).length} highlights{b.buttonLabel ? ` · button: ${b.buttonLabel}` : ''}</p>
              </div>
              <div className="flex flex-col gap-2 flex-shrink-0">
                <button onClick={() => startEdit(b)} className="text-xs text-[#4ade80] hover:underline">Edit</button>
                <button onClick={() => remove(b.id)} className="text-xs text-red-400 hover:underline">Delete</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ─── Hero section ────────────────────────────────────────────────────────────

function HeroSection({
  banners,
  onSave,
}: {
  banners: HeroBanner[];
  onSave: (banners: HeroBanner[]) => Promise<void>;
}) {
  const [draft, setDraft] = useState<HeroBanner[]>(banners);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => { setDraft(banners); }, [banners]);

  const update = (idx: number, patch: Partial<HeroBanner>) => {
    setDraft(draft.map((b, i) => (i === idx ? { ...b, ...patch } : b)));
  };

  const add = () => {
    if (draft.length >= 2) return;
    setDraft([...draft, {
      id: `hero_${Date.now()}`,
      title: '',
      description: '',
      image: '',
      buttonLabel: 'JOIN NOW',
      buttonLink: '/',
      enabled: true,
      type: 'hero',
    }]);
  };

  const remove = (idx: number) => setDraft(draft.filter((_, i) => i !== idx));

  const save = async () => {
    setIsSaving(true);
    try {
      await onSave(draft);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      {draft.length < 2 && (
        <button onClick={add} className="flex items-center gap-2 bg-[#4ade80] text-black px-4 py-2 rounded-lg text-sm font-bold hover:bg-green-400">
          <Plus className="w-4 h-4" /> Add Hero Banner ({draft.length}/2)
        </button>
      )}

      {draft.length === 0 && (
        <div className="text-center py-12 bg-[#141414] rounded-2xl border border-white/5">
          <p className="text-gray-500 text-sm">No hero banners. Add up to 2.</p>
        </div>
      )}

      {draft.map((banner, idx) => (
        <div key={banner.id} className="bg-[#141414] rounded-2xl border border-white/10 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-white font-bold text-sm">Banner {idx + 1}</h3>
            <div className="flex items-center gap-2">
              <button onClick={() => update(idx, { enabled: !banner.enabled })} className="text-gray-400 hover:text-white">
                {banner.enabled ? <ToggleRight className="w-6 h-6 text-[#4ade80]" /> : <ToggleLeft className="w-6 h-6" />}
              </button>
              <button onClick={() => remove(idx)} className="text-red-400 hover:text-red-300">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <MediaUploadField
            label="Background image"
            value={banner.image}
            onChange={(url) => update(idx, { image: url })}
            accept="image/*"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-gray-400 block mb-1.5">Heading (white)</label>
              <input
                type="text"
                value={banner.title}
                onChange={(e) => update(idx, { title: e.target.value })}
                placeholder="e.g. GRAND SLAM TICKETS"
                className="w-full bg-[#0f0f0f] text-white text-sm rounded-lg px-3 py-2.5 border border-white/10 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 block mb-1.5">Subtitle (green)</label>
              <input
                type="text"
                value={banner.description}
                onChange={(e) => update(idx, { description: e.target.value })}
                placeholder="e.g. GET YOUR SEATS NOW"
                className="w-full bg-[#0f0f0f] text-white text-sm rounded-lg px-3 py-2.5 border border-white/10 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-gray-400 block mb-1.5">Button label</label>
              <input
                type="text"
                value={banner.buttonLabel}
                onChange={(e) => update(idx, { buttonLabel: e.target.value })}
                placeholder="JOIN NOW"
                className="w-full bg-[#0f0f0f] text-white text-sm rounded-lg px-3 py-2.5 border border-white/10 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 block mb-1.5">Button link</label>
              <input
                type="text"
                value={banner.buttonLink}
                onChange={(e) => update(idx, { buttonLink: e.target.value })}
                placeholder="/venue/..."
                className="w-full bg-[#0f0f0f] text-white text-sm rounded-lg px-3 py-2.5 border border-white/10 focus:outline-none"
              />
            </div>
          </div>
        </div>
      ))}

      {draft.length > 0 && (
        <button
          onClick={save}
          disabled={isSaving}
          className="w-full bg-[#4ade80] text-black font-bold py-2.5 rounded-lg hover:bg-green-400 disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {isSaving ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : <><Save className="w-4 h-4" /> Save Hero Banners</>}
        </button>
      )}
    </div>
  );
}

// ─── Ad section ──────────────────────────────────────────────────────────────

function AdSection({
  ad,
  onSave,
}: {
  ad: AdWidget | null;
  onSave: (ad: AdWidget) => Promise<void>;
}) {
  const [draft, setDraft] = useState<AdWidget>(
    ad || {
      title: '',
      description: '',
      image: '',
      buttonLabel: 'CLAIM BONUS',
      buttonLink: '/',
      enabled: false,
    }
  );
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (ad) setDraft(ad);
  }, [ad]);

  const save = async () => {
    setIsSaving(true);
    try {
      await onSave(draft);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="bg-[#141414] rounded-2xl border border-white/10 p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-white font-bold text-sm">Wide Ad Widget (between Trending and Most Visited)</h3>
        <button
          onClick={() => setDraft({ ...draft, enabled: !draft.enabled })}
          className="flex items-center gap-2 text-xs text-gray-400 hover:text-white"
        >
          {draft.enabled ? <ToggleRight className="w-6 h-6 text-[#4ade80]" /> : <ToggleLeft className="w-6 h-6" />}
          {draft.enabled ? 'Enabled' : 'Disabled'}
        </button>
      </div>

      <MediaUploadField
        label="Background image"
        value={draft.image}
        onChange={(url) => setDraft({ ...draft, image: url })}
        accept="image/*"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-bold text-gray-400 block mb-1.5">Heading (white)</label>
          <input
            type="text"
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
            placeholder="e.g. SPORT BETTING"
            className="w-full bg-[#0f0f0f] text-white text-sm rounded-lg px-3 py-2.5 border border-white/10 focus:outline-none"
          />
        </div>
        <div>
          <label className="text-xs font-bold text-gray-400 block mb-1.5">Subtitle (green)</label>
          <input
            type="text"
            value={draft.description}
            onChange={(e) => setDraft({ ...draft, description: e.target.value })}
            placeholder="e.g. WELCOME BONUS UP TO $300"
            className="w-full bg-[#0f0f0f] text-white text-sm rounded-lg px-3 py-2.5 border border-white/10 focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-bold text-gray-400 block mb-1.5">Button label</label>
          <input
            type="text"
            value={draft.buttonLabel}
            onChange={(e) => setDraft({ ...draft, buttonLabel: e.target.value })}
            placeholder="CLAIM BONUS"
            className="w-full bg-[#0f0f0f] text-white text-sm rounded-lg px-3 py-2.5 border border-white/10 focus:outline-none"
          />
        </div>
        <div>
          <label className="text-xs font-bold text-gray-400 block mb-1.5">Button link</label>
          <input
            type="text"
            value={draft.buttonLink}
            onChange={(e) => setDraft({ ...draft, buttonLink: e.target.value })}
            placeholder="/venue/..."
            className="w-full bg-[#0f0f0f] text-white text-sm rounded-lg px-3 py-2.5 border border-white/10 focus:outline-none"
          />
        </div>
      </div>

      <button
        onClick={save}
        disabled={isSaving}
        className="w-full bg-[#4ade80] text-black font-bold py-2.5 rounded-lg hover:bg-green-400 disabled:opacity-50 flex items-center justify-center gap-2"
      >
        {isSaving ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : <><Save className="w-4 h-4" /> Save Ad Widget</>}
      </button>
    </div>
  );
}