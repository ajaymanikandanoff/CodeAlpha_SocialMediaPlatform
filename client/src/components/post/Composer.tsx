import { useState } from 'react';
import { ImagePlus, Smile } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Avatar } from '../ui/Avatar';
import { Modal } from '../ui/Modal';
import { PostEditor } from './PostEditor';

export function Composer() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="surface-card p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <Avatar user={user} size="md" />
          <button
            onClick={() => setOpen(true)}
            className="flex-1 rounded-2xl bg-ink-50 px-4 py-3 text-left text-sm font-medium text-ink-400 transition hover:bg-brand-50 hover:text-brand-600 dark:bg-white/[0.04] dark:hover:bg-brand-500/10"
          >
            Share something with your circle...
          </button>
          <button onClick={() => setOpen(true)} className="icon-button hidden sm:inline-flex" aria-label="Add image">
            <ImagePlus size={19} />
          </button>
          <button onClick={() => setOpen(true)} className="icon-button hidden sm:inline-flex" aria-label="Add emoji">
            <Smile size={19} />
          </button>
        </div>
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title="Create a post" size="lg">
        <PostEditor autoFocus onDone={() => setOpen(false)} />
      </Modal>
    </>
  );
}
