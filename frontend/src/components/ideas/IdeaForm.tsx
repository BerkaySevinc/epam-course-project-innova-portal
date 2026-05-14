import { useState, useRef, useEffect, type FormEvent } from 'react';
import Input from '../ui/Input';
import Button from '../ui/Button';
import type { Attachment } from '../../types';
import * as api from '../../services/api';

const CATEGORIES = ['Technology', 'Process', 'People', 'Customer Experience', 'Other'] as const;

const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'image/png', 'image/jpeg', 'image/gif', 'image/webp',
]);
const MAX_FILE_SIZE = 10 * 1024 * 1024;
const MAX_FILES = 5;
const AUTO_SAVE_DELAY = 30_000;

interface PendingFile {
  file: File;
  id: string;
}

interface Props {
  draftId?: number;
  initialTitle?: string;
  initialDescription?: string;
  initialCategory?: string;
  initialAttachments?: Attachment[];
  onSaved?: (draftId: number) => void;
  onManualSave?: () => void;
  onSubmitted?: () => void;
}

export default function IdeaForm({
  draftId: initialDraftId,
  initialTitle = '',
  initialDescription = '',
  initialCategory = '',
  initialAttachments = [],
  onSaved,
  onManualSave,
  onSubmitted,
}: Props) {
  const [title, setTitle] = useState(initialTitle);
  const [description, setDescription] = useState(initialDescription);
  const [category, setCategory] = useState(initialCategory);
  const [pendingFiles, setPendingFiles] = useState<PendingFile[]>([]);
  const [savedAttachments, setSavedAttachments] = useState<Attachment[]>(initialAttachments);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [autoSaveBlocked, setAutoSaveBlocked] = useState(false);

  const draftIdRef = useRef<number | undefined>(initialDraftId);
  const autoSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isDirtyRef = useRef(false);

  // Auto-save: schedule on any field change
  useEffect(() => {
    if (autoSaveBlocked) return;
    isDirtyRef.current = true;
    if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
    autoSaveTimer.current = setTimeout(() => {
      if (!isDirtyRef.current) return;
      void triggerAutoSave();
    }, AUTO_SAVE_DELAY);
    return () => {
      if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, description, category, pendingFiles, autoSaveBlocked]);

  // Pause auto-save when tab hidden
  useEffect(() => {
    function onVisibility() {
      if (document.hidden && autoSaveTimer.current) {
        clearTimeout(autoSaveTimer.current);
        autoSaveTimer.current = null;
      }
    }
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  async function triggerAutoSave() {
    isDirtyRef.current = false;
    const fd = buildFormData('Draft');
    try {
      if (draftIdRef.current) {
        const { idea } = await api.updateDraft(draftIdRef.current, fd);
        onSaved?.(idea.id);
      } else {
        const { idea } = await api.createIdea(fd);
        draftIdRef.current = idea.id;
        onSaved?.(idea.id);
      }
    } catch (err: unknown) {
      const status = (err as { status?: number }).status;
      if (status === 409) {
        // Draft was submitted externally — stop auto-save silently but notify
        setAutoSaveBlocked(true);
      }
      // other errors are silently ignored during auto-save
    }
  }

  function buildFormData(status: 'Draft' | 'Submitted') {
    const fd = new FormData();
    fd.append('title', title);
    fd.append('description', description);
    fd.append('category', category || 'Other');
    fd.append('status', status);
    for (const { file } of pendingFiles) fd.append('files', file);
    return fd;
  }

  function validateFiles(files: File[]): { valid: File[]; errs: string[] } {
    const valid: File[] = [];
    const errs: string[] = [];
    for (const file of files) {
      if (!ALLOWED_MIME_TYPES.has(file.type)) {
        errs.push(`"${file.name}" is not a supported file type.`);
      } else if (file.size > MAX_FILE_SIZE) {
        errs.push(`"${file.name}" exceeds the 10 MB size limit.`);
      } else {
        valid.push(file);
      }
    }
    return { valid, errs };
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    // Copy to Array BEFORE resetting the input — FileList is a live reference
    // and input.value = '' empties it in Chromium.
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;

    const currentCount = savedAttachments.length + pendingFiles.length;
    const available = MAX_FILES - currentCount;
    if (available <= 0) {
      setErrors((prev) => ({ ...prev, files: `Maximum ${MAX_FILES} attachments allowed.` }));
      return;
    }

    const { valid, errs } = validateFiles(files);
    if (errs.length > 0) {
      setErrors((prev) => ({ ...prev, files: errs.join(' ') }));
      return;
    }

    const toAdd = valid.slice(0, available);
    if (valid.length > available) {
      setErrors((prev) => ({ ...prev, files: `Only ${available} more file(s) can be added (max ${MAX_FILES}).` }));
    } else {
      setErrors((prev) => { const e = { ...prev }; delete e.files; return e; });
    }
    setPendingFiles((prev) => [...prev, ...toAdd.map((f) => ({ file: f, id: crypto.randomUUID() }))]);
  }

  function removePending(id: string) {
    setPendingFiles((prev) => prev.filter((p) => p.id !== id));
  }

  async function removeSaved(attachment: Attachment) {
    if (!draftIdRef.current) return;
    try {
      await api.removeAttachment(draftIdRef.current, attachment.id);
      setSavedAttachments((prev) => prev.filter((a) => a.id !== attachment.id));
    } catch {
      setApiError('Failed to remove attachment.');
    }
  }

  function validateForSubmit() {
    const e: Record<string, string> = {};
    if (!title.trim() || title.length < 3) e.title = 'Title must be at least 3 characters';
    if (!description.trim() || description.length < 10) e.description = 'Description must be at least 10 characters';
    if (!category) e.category = 'Category is required';
    return e;
  }

  async function handleSaveDraft() {
    if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
    isDirtyRef.current = false;
    setSavingDraft(true);
    setApiError('');
    const fd = buildFormData('Draft');
    try {
      if (draftIdRef.current) {
        const { idea } = await api.updateDraft(draftIdRef.current, fd);
        setPendingFiles([]);
        setSavedAttachments(idea.attachments ?? []);
        onManualSave ? onManualSave() : onSaved?.(idea.id);
      } else {
        const { idea } = await api.createIdea(fd);
        draftIdRef.current = idea.id;
        setPendingFiles([]);
        setSavedAttachments(idea.attachments ?? []);
        onManualSave ? onManualSave() : onSaved?.(idea.id);
      }
    } catch (err: unknown) {
      setApiError((err as { message?: string }).message ?? 'Failed to save draft');
    } finally {
      setSavingDraft(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
    isDirtyRef.current = false;
    const errs = validateForSubmit();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setApiError('');
    setLoading(true);
    try {
      if (draftIdRef.current) {
        // Single PATCH with status='Submitted': backend runs update() then submit() in one call
        const fd = buildFormData('Submitted');
        await api.updateDraft(draftIdRef.current, fd);
        onSubmitted?.();
      } else {
        const fd = buildFormData('Submitted');
        await api.createIdea(fd);
        onSubmitted?.();
      }
    } catch (err: unknown) {
      setApiError((err as { message?: string }).message ?? 'Submission failed');
    } finally {
      setLoading(false);
    }
  }

  const totalFiles = savedAttachments.length + pendingFiles.length;

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Input
        label="Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        error={errors.title}
        placeholder="A concise idea title"
      />

      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-white/70">Description</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          placeholder="Describe your idea in detail…"
          className={`px-3 py-2 rounded-lg bg-white/10 border ${errors.description ? 'border-red-400' : 'border-white/20'} text-white placeholder-white/30 focus:outline-none focus:border-violet-400 transition-colors resize-none`}
        />
        {errors.description && <p className="text-xs text-red-400">{errors.description}</p>}
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-white/70">Category</label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className={`px-3 py-2 rounded-lg bg-white/10 border ${errors.category ? 'border-red-400' : 'border-white/20'} text-white focus:outline-none focus:border-violet-400 transition-colors`}
        >
          <option value="" disabled>Select a category</option>
          {CATEGORIES.map((c) => <option key={c} value={c} className="bg-gray-900">{c}</option>)}
        </select>
        {errors.category && <p className="text-xs text-red-400">{errors.category}</p>}
      </div>

      {/* Attachments */}
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-white/70">
          Attachments <span className="text-white/30">(optional · max {MAX_FILES} files · 10 MB each)</span>
        </label>

        {/* Already-saved attachments (on draft resume) */}
        {savedAttachments.map((a) => (
          <div key={a.id} className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm">
            <span className="text-white/70 truncate">{a.originalName}</span>
            <span className="text-white/30 text-xs shrink-0">{(a.size / 1024).toFixed(0)} KB</span>
            <button
              type="button"
              onClick={() => removeSaved(a)}
              className="text-red-400/70 hover:text-red-400 text-xs ml-2 shrink-0 transition-colors"
            >
              ✕
            </button>
          </div>
        ))}

        {/* Pending (not yet uploaded) files */}
        {pendingFiles.map(({ file, id }) => (
          <div key={id} className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-violet-500/10 border border-violet-400/20 text-sm">
            <span className="text-white/70 truncate">{file.name}</span>
            <span className="text-white/30 text-xs shrink-0">{(file.size / 1024).toFixed(0)} KB</span>
            <button
              type="button"
              onClick={() => removePending(id)}
              className="text-red-400/70 hover:text-red-400 text-xs ml-2 shrink-0 transition-colors"
            >
              ✕
            </button>
          </div>
        ))}

        {totalFiles < MAX_FILES && (
          <label className="flex items-center gap-2 px-3 py-2 rounded-lg border border-dashed border-white/20 text-white/40 text-sm cursor-pointer hover:border-violet-400/40 hover:text-white/60 transition-colors">
            <span>+ Add file</span>
            <input
              type="file"
              multiple
              accept=".pdf,.docx,.pptx,.xlsx,.png,.jpg,.jpeg,.gif,.webp"
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>
        )}

        {errors.files && <p className="text-xs text-red-400">{errors.files}</p>}
        {totalFiles >= MAX_FILES && (
          <p className="text-xs text-white/30">Maximum {MAX_FILES} attachments reached.</p>
        )}
      </div>

      {apiError && <p className="text-sm text-red-400">{apiError}</p>}
      {autoSaveBlocked && (
        <p className="text-sm text-amber-400/80">Auto-save stopped — this draft may have already been submitted elsewhere.</p>
      )}

      <div className="flex gap-3 mt-1">
        <Button
          type="button"
          variant="secondary"
          onClick={handleSaveDraft}
          disabled={savingDraft || loading}
          className="flex-1"
        >
          {savingDraft ? 'Saving…' : 'Save as Draft'}
        </Button>
        <Button type="submit" disabled={loading || savingDraft} className="flex-1">
          {loading ? 'Submitting…' : 'Submit Idea'}
        </Button>
      </div>
    </form>
  );
}
