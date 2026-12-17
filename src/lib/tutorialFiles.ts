import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

/** Resolve stored object paths, including existing public-link records. */
export function tutorialObjectPath(value: string): string | null {
  if (!value.includes('://')) return value;
  const marker = '/storage/v1/object/public/tutorials/';
  try {
    const url = new URL(value);
    if (url.origin !== new URL(import.meta.env.VITE_SUPABASE_URL).origin) return null;
    const offset = url.pathname.indexOf(marker);
    return offset >= 0 ? decodeURIComponent(url.pathname.slice(offset + marker.length)) : null;
  } catch { return null; }
}

export async function downloadTutorial(value: string, fileName?: string | null) {
  const path = tutorialObjectPath(value);
  if (!path) { toast.error('This tutorial file is unavailable'); return; }
  // An authenticated download rechecks current authorization on every request.
  const { data, error } = await supabase.storage.from('tutorials').download(path);
  if (error || !data) { toast.error('This tutorial is no longer available for your authorization'); return; }
  const url = URL.createObjectURL(data);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName || 'tutorial.pdf';
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
