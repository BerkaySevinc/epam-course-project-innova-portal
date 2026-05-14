import { useState, useRef, type FormEvent } from 'react';
import Input from '../ui/Input';
import Button from '../ui/Button';

const CATEGORIES = ['Technology', 'Process', 'People', 'Customer Experience', 'Other'] as const;

interface Props {
  onSubmit: (data: FormData) => Promise<void>;
}

export default function IdeaForm({ onSubmit }: Props) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [fileName, setFileName] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function validate() {
    const e: Record<string, string> = {};
    if (!title.trim()) e.title = 'Title is required';
    if (!description.trim()) e.description = 'Description is required';
    if (!category) e.category = 'Category is required';
    return e;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setApiError('');
    setLoading(true);

    const fd = new FormData();
    fd.append('title', title);
    fd.append('description', description);
    fd.append('category', category);
    if (fileRef.current?.files?.[0]) {
      fd.append('file', fileRef.current.files[0]);
    }

    try {
      await onSubmit(fd);
    } catch (err: unknown) {
      setApiError((err as { message?: string }).message ?? 'Submission failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} error={errors.title} placeholder="A concise idea title" />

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

      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-white/70">Attachment <span className="text-white/30">(optional)</span></label>
        <input
          ref={fileRef}
          type="file"
          accept=".pdf,.docx,.pptx,.xlsx,.png,.jpg,.jpeg,.gif"
          multiple={false}
          onChange={(e) => setFileName(e.target.files?.[0]?.name ?? '')}
          className="text-white/50 text-sm file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:bg-violet-600/50 file:text-white file:text-sm hover:file:bg-violet-500/60"
        />
        {fileName && <p className="text-xs text-white/40">Selected: {fileName}</p>}
      </div>

      {apiError && <p className="text-sm text-red-400">{apiError}</p>}
      <Button type="submit" disabled={loading}>{loading ? 'Submitting…' : 'Submit Idea'}</Button>
    </form>
  );
}
