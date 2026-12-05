import { useRef, useState } from "react";
import { Loader2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import api from "@/lib/api";
import { errorMessage } from "@/lib/auth";

const MAX_BYTES = 8 * 1024 * 1024;

/** Uploads photos from the computer and hands back their URLs (one call per photo). */
export const PhotoUpload = ({ onUploaded, multiple = false, label = "Upload photo" }: { onUploaded: (url: string) => void; multiple?: boolean; label?: string }) => {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    try {
      for (const file of Array.from(files)) {
        if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error(`${file.name}: use a JPG, PNG or WebP image`);
        if (file.size > MAX_BYTES) throw new Error(`${file.name} is over 8 MB`);
        const body = new FormData();
        body.append("file", file);
        const { data } = await api.post<{ url: string }>("/admin/uploads", body);
        onUploaded(data.url);
      }
    } catch (err) {
      toast.error(errorMessage(err, "Upload failed"));
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };

  return (
    <>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple={multiple} className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => upload(e.target.files)} />
      <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => input.current?.click()}>
        {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
        {busy ? "Uploading…" : label}
      </Button>
    </>
  );
};
