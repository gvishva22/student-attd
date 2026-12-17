import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Student } from '@/lib/supabase';
import { Loader2, Camera, Check } from 'lucide-react';

const AVATAR_TINTS = [
  'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  'bg-sky-500/20 text-sky-300 border-sky-500/40',
  'bg-amber-500/20 text-amber-300 border-amber-500/40',
  'bg-rose-500/20 text-rose-300 border-rose-500/40',
  'bg-violet-500/20 text-violet-300 border-violet-500/40',
];

export function initialsOf(name: string) {
  return name
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export function tintFor(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return AVATAR_TINTS[h % AVATAR_TINTS.length];
}

interface StudentAvatarProps {
  student: Student;
  size?: 'sm' | 'lg';
  onPhotoChange?: (url: string | null) => void;
}

export default function StudentAvatar({ student, size = 'sm', onPhotoChange }: StudentAvatarProps) {
  const [uploading, setUploading] = useState(false);
  const [justDone, setJustDone] = useState(false);

  const dims = size === 'lg' ? 'w-20 h-20 text-xl' : 'w-9 h-9 text-xs';
  const canUpload = Boolean(onPhotoChange);

  const handleFile = async (file: File) => {
    if (!onPhotoChange) return;
    setUploading(true);
    const ext = file.name.split('.').pop() || 'jpg';
    const path = `${student.id}.${ext}`;
    const { error: upErr } = await supabase.storage
      .from('student-photos')
      .upload(path, file, { upsert: true, contentType: file.type });
    if (upErr) {
      setUploading(false);
      alert('Photo upload failed: ' + upErr.message);
      return;
    }
    const { data } = supabase.storage.from('student-photos').getPublicUrl(path);
    const url = `${data.publicUrl}?v=${Date.now()}`;
    onPhotoChange(url);
    setUploading(false);
    setJustDone(true);
    setTimeout(() => setJustDone(false), 1500);
  };

  return (
    <div className={`relative group/avatar ${size === 'lg' ? 'inline-block' : 'inline-flex'}`}>
      {student.photo_url ? (
        <img
          src={student.photo_url}
          alt={student.name}
          className={`${dims} rounded-full object-cover border-2 border-slate-700 transition-all duration-200 group-hover/avatar:border-emerald-500/60`}
        />
      ) : (
        <div
          className={`${dims} ${tintFor(student.id)} rounded-full border-2 flex items-center justify-center font-bold transition-all duration-200 group-hover/avatar:border-emerald-500/60`}
        >
          {initialsOf(student.name)}
        </div>
      )}

      {uploading ? (
        <span className="absolute inset-0 rounded-full bg-slate-950/70 flex items-center justify-center">
          <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
        </span>
      ) : justDone ? (
        <span className="absolute inset-0 rounded-full bg-emerald-500/80 flex items-center justify-center animate-fade-in">
          <Check className="w-4 h-4 text-slate-950" strokeWidth={3} />
        </span>
      ) : canUpload ? (
        <label
          className="absolute inset-0 rounded-full bg-slate-950/70 flex items-center justify-center opacity-0 group-hover/avatar:opacity-100 transition-opacity cursor-pointer"
          title="Upload photo"
        >
          <Camera className={size === 'lg' ? 'w-6 h-6 text-slate-200' : 'w-3.5 h-3.5 text-slate-200'} />
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
              e.target.value = '';
            }}
          />
        </label>
      ) : null}
    </div>
  );
}
