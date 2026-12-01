import { Link } from 'react-router-dom';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { PostEditor } from '../components/post/PostEditor';
import { useToast } from '../context/ToastContext';
import { useNavigate } from 'react-router-dom';

export function CreatePostPage() {
  const navigate = useNavigate();
  const { success } = useToast();

  return (
    <div className="space-y-5">
      <Link to="/feed" className="inline-flex items-center gap-2 text-sm font-bold text-ink-500 hover:text-brand-600">
        <ArrowLeft size={17} /> Back to feed
      </Link>
      <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-brand-600 via-brand-500 to-coral-500 p-6 text-white shadow-glow">
        <div className="grid-pattern absolute inset-0 opacity-20" />
        <div className="relative flex items-center gap-3">
          <Sparkles size={22} />
          <div>
            <h2 className="text-xl font-extrabold">Share something worth reading.</h2>
            <p className="text-xs text-white/75">Add images, tell a story, start a conversation.</p>
          </div>
        </div>
      </div>
      <div className="surface-card overflow-hidden">
        <PostEditor onDone={() => { success('Your post is live'); navigate('/feed'); }} />
      </div>
    </div>
  );
}
