import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Download,
  Film,
  Heart,
  Home,
  Image as ImageIcon,
  MessageCircle,
  Play,
  Plus,
  PlusSquare,
  Search,
  Send,
  Trash2,
  User as UserIcon,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import type { ApiResponse } from '../types/auth';
import type { ChatPartner, DirectMessage, MediaPost, MediaStory } from '../types/media';
import type { Member } from '../types/organisation';

type MediaTab = 'FEED' | 'REELS' | 'SEARCH' | 'MESSAGES' | 'PROFILE';

export function BniMediaPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isAdmin =
    user?.roles.includes('SUPER_ADMIN') || user?.roles.includes('CHAPTER_ADMIN');

  const [tab, setTab] = useState<MediaTab>('FEED');
  const [profileSubTab, setProfileSubTab] = useState<'POSTS' | 'REELS' | 'SAVED'>('POSTS');
  const [searchMemberSubTab, setSearchMemberSubTab] = useState<'POSTS' | 'REELS'>('POSTS');
  const [posts, setPosts] = useState<MediaPost[]>([]);
  const [stories, setStories] = useState<MediaStory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Search Members state
  const [directoryMembers, setDirectoryMembers] = useState<Member[]>([]);
  const [memberSearch, setMemberSearch] = useState('');
  const [selectedSearchMember, setSelectedSearchMember] = useState<Member | null>(null);
  // Upload modal
  const [showUpload, setShowUpload] = useState<'POST' | 'REEL' | 'STORY' | null>(null);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadCaption, setUploadCaption] = useState('');
  const [uploading, setUploading] = useState(false);

  // Story viewer
  const [activeStory, setActiveStory] = useState<MediaStory | null>(null);
  const [storyProgress, setStoryProgress] = useState(0);
  const [storyPaused, setStoryPaused] = useState(false);
  const [storyReply, setStoryReply] = useState('');
  const [storyReplySent, setStoryReplySent] = useState(false);

  const activeStoryIdx = activeStory ? stories.findIndex((s) => s.id === activeStory.id) : -1;

  const goNextStory = () => {
    if (activeStoryIdx >= 0 && activeStoryIdx < stories.length - 1) {
      setActiveStory(stories[activeStoryIdx + 1]);
      setStoryProgress(0);
      setStoryReply('');
      setStoryReplySent(false);
    } else {
      setActiveStory(null);
    }
  };

  const goPrevStory = () => {
    if (activeStoryIdx > 0) {
      setActiveStory(stories[activeStoryIdx - 1]);
      setStoryProgress(0);
      setStoryReply('');
      setStoryReplySent(false);
    }
  };

  const sendStoryReply = async (text: string) => {
    if (!activeStory || !text.trim()) return;
    if (activeStory.author.userId === user?.id) return;
    await api.post('/media/messages', {
      recipientUserId: activeStory.author.userId,
      content: `Replied to your story: ${text.trim()}`,
    });
    setStoryReply('');
    setStoryReplySent(true);
    setStoryPaused(false);
    window.setTimeout(() => setStoryReplySent(false), 2000);
  };

  useEffect(() => {
    if (!activeStory) {
      setStoryProgress(0);
      setStoryPaused(false);
      setStoryReply('');
      setStoryReplySent(false);
      return;
    }
    setStoryProgress(0);
  }, [activeStory?.id]);

  useEffect(() => {
    if (!activeStory || storyPaused) return;
    if (activeStory.mediaMimeType?.startsWith('video/')) return;
    const stepMs = 50;
    const totalMs = 5000;
    const timer = window.setInterval(() => {
      setStoryProgress((prev) => {
        const next = prev + (stepMs / totalMs) * 100;
        if (next >= 100) {
          window.clearInterval(timer);
          goNextStory();
          return 100;
        }
        return next;
      });
    }, stepMs);
    return () => window.clearInterval(timer);
  }, [activeStory?.id, storyPaused]);

  // Comments
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const [openComments, setOpenComments] = useState<Record<string, boolean>>({});

  // Instagram Reels Player state
  const reelsContainerRef = useRef<HTMLDivElement | null>(null);
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});
  const feedVideoRefs = useRef<Record<string, HTMLVideoElement | null>>({});
  const [activeReelIdx, setActiveReelIdx] = useState(0);
  const [reelMuted, setReelMuted] = useState(true);
  const [pausedReels, setPausedReels] = useState<Record<string, boolean>>({});
  const [reelCommentPost, setReelCommentPost] = useState<MediaPost | null>(null);
  const [profilePreviewPost, setProfilePreviewPost] = useState<MediaPost | null>(null);
  const profileReelsRef = useRef<HTMLDivElement | null>(null);
  const profileVideoRefs = useRef<Record<string, HTMLVideoElement | null>>({});
  const [profileReelIdx, setProfileReelIdx] = useState(0);

  useEffect(() => {
    if (!profilePreviewPost) return;
    const authorReels = posts.filter(
      (x) =>
        x.author.userId === profilePreviewPost.author.userId &&
        (x.postType === 'REEL' || !!x.mediaMimeType?.startsWith('video/'))
    );
    authorReels.forEach((r, idx) => {
      const vid = profileVideoRefs.current[r.id];
      if (!vid) return;
      if (idx === profileReelIdx) {
        vid.play().catch(() => {});
      } else {
        vid.pause();
      }
    });
  }, [profilePreviewPost, profileReelIdx, posts]);

  useEffect(() => {
    if (!profilePreviewPost) return;
    const authorReels = posts.filter(
      (x) =>
        x.author.userId === profilePreviewPost.author.userId &&
        (x.postType === 'REEL' || !!x.mediaMimeType?.startsWith('video/'))
    );
    const idx = Math.max(0, authorReels.findIndex((x) => x.id === profilePreviewPost.id));
    setProfileReelIdx(idx);
    window.setTimeout(() => {
      const el = profileReelsRef.current;
      if (el && idx > 0) {
        el.scrollTo({ top: idx * el.clientHeight, behavior: 'auto' });
      }
    }, 30);
  }, [profilePreviewPost?.id]);

  useEffect(() => {
    if (tab !== 'REELS') return;
    posts.forEach((p, idx) => {
      const vid = videoRefs.current[p.id];
      if (!vid) return;
      if (idx === activeReelIdx && !pausedReels[p.id]) {
        vid.play().catch(() => {});
      } else {
        vid.pause();
      }
    });
  }, [tab, activeReelIdx, posts, pausedReels]);

  useEffect(() => {
    if (tab !== 'FEED') {
      Object.values(feedVideoRefs.current).forEach((v) => v?.pause());
      return;
    }
    const ratios = new Map<Element, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          ratios.set(entry.target, entry.isIntersecting ? entry.intersectionRatio : 0);
        });
        let bestEl: HTMLVideoElement | null = null;
        let bestRatio = 0.45;
        Object.values(feedVideoRefs.current).forEach((vid) => {
          if (!vid) return;
          const r = ratios.get(vid) ?? 0;
          if (r > bestRatio) {
            bestRatio = r;
            bestEl = vid;
          }
        });
        Object.values(feedVideoRefs.current).forEach((vid) => {
          if (!vid) return;
          if (vid === bestEl) {
            vid.play().catch(() => {});
          } else {
            vid.pause();
          }
        });
      },
      { threshold: [0, 0.25, 0.5, 0.75, 1] }
    );
    Object.values(feedVideoRefs.current).forEach((vid) => {
      if (vid) observer.observe(vid);
    });
    return () => {
      observer.disconnect();
      Object.values(feedVideoRefs.current).forEach((v) => v?.pause());
    };
  }, [tab, posts]);

  // Messages
  const [partners, setPartners] = useState<ChatPartner[]>([]);
  const [selectedPartner, setSelectedPartner] = useState<ChatPartner | null>(null);
  const [mobileChatOpen, setMobileChatOpen] = useState(false);
  const [chatSearch, setChatSearch] = useState('');
  const [messages, setMessages] = useState<DirectMessage[]>([]);
  const [messageText, setMessageText] = useState('');

  const loadFeedAndStories = async (activeTab = tab) => {
    setLoading(true);
    setError(null);
    try {
      const [storiesRes, postsRes] = await Promise.all([
        api.get<ApiResponse<MediaStory[]>>('/media/stories'),
        activeTab === 'REELS'
          ? api.get<ApiResponse<MediaPost[]>>('/media/posts?type=REEL')
          : api.get<ApiResponse<MediaPost[]>>('/media/posts'),
      ]);
      setStories(storiesRes.data.data);
      setPosts(postsRes.data.data);
    } catch {
      setError('Failed to load BNI Media');
    } finally {
      setLoading(false);
    }
  };

  const loadPartners = async () => {
    try {
      const res = await api.get<ApiResponse<ChatPartner[]>>('/media/messages/partners');
      setPartners(res.data.data);
      if (!selectedPartner && res.data.data.length > 0) {
        setSelectedPartner(res.data.data[0]);
      }
    } catch {
      setError('Failed to load chat members');
    }
  };

  const loadConversation = async (partnerUserId: string) => {
    try {
      const res = await api.get<ApiResponse<DirectMessage[]>>(`/media/messages/${partnerUserId}`);
      setMessages(res.data.data);
      setPartners((prev) =>
        prev.map((p) => (p.userId === partnerUserId ? { ...p, unreadCount: 0 } : p))
      );
    } catch {
      setError('Failed to load messages');
    }
  };

  useEffect(() => {
    if (tab === 'MESSAGES') {
      loadPartners();
    } else if (tab === 'SEARCH') {
      api
        .get<ApiResponse<Member[]>>('/members')
        .then((res) => setDirectoryMembers(res.data.data))
        .catch(() => {});
      loadFeedAndStories('FEED');
    } else {
      loadFeedAndStories(tab);
    }
  }, [tab]);

  useEffect(() => {
    if (tab === 'MESSAGES' && selectedPartner) {
      loadConversation(selectedPartner.userId);
    }
  }, [selectedPartner?.userId, tab]);

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile || !showUpload) return;
    setUploading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append('file', uploadFile);
      if (uploadCaption.trim()) formData.append('caption', uploadCaption.trim());

      if (showUpload === 'STORY') {
        await api.post('/media/stories', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        formData.append('postType', showUpload);
        await api.post('/media/posts', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }
      setShowUpload(null);
      setUploadFile(null);
      setUploadCaption('');
      loadFeedAndStories(tab === 'MESSAGES' ? 'FEED' : tab);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg || 'Failed to upload media (max 50MB)');
    } finally {
      setUploading(false);
    }
  };

  const handleLike = async (postId: string) => {
    const res = await api.post<ApiResponse<MediaPost>>(`/media/posts/${postId}/like`);
    setPosts((prev) => prev.map((p) => (p.id === postId ? res.data.data : p)));
  };

  const handleSave = async (postId: string) => {
    const res = await api.post<ApiResponse<MediaPost>>(`/media/posts/${postId}/save`);
    setPosts((prev) => prev.map((p) => (p.id === postId ? res.data.data : p)));
  };

  const handleAddComment = async (postId: string) => {
    const text = (commentInputs[postId] || '').trim();
    if (!text) return;
    const res = await api.post<ApiResponse<MediaPost>>(`/media/posts/${postId}/comments`, {
      content: text,
    });
    setPosts((prev) => prev.map((p) => (p.id === postId ? res.data.data : p)));
    setCommentInputs((prev) => ({ ...prev, [postId]: '' }));
    setOpenComments((prev) => ({ ...prev, [postId]: true }));
  };

  const handleDeletePost = async (postId: string) => {
    await api.delete(`/media/posts/${postId}`);
    setPosts((prev) => prev.filter((p) => p.id !== postId));
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPartner || !messageText.trim()) return;
    const res = await api.post<ApiResponse<DirectMessage>>('/media/messages', {
      recipientUserId: selectedPartner.userId,
      content: messageText.trim(),
    });
    setMessages((prev) => [...prev, res.data.data]);
    setMessageText('');
  };

  const renderAvatar = (name: string, photo?: string, size = 'h-9 w-9') => {
    if (photo) {
      return (
        <img
          src={photo}
          alt={name}
          className={`${size} shrink-0 rounded-full object-cover ring-1 ring-slate-200`}
        />
      );
    }
    const initials = name
      .split(' ')
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
    return (
      <div
        className={`flex ${size} shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0a0f1d] to-[#1e3a5f] text-xs font-extrabold text-amber-400`}
      >
        {initials}
      </div>
    );
  };

  const totalUnread = partners.reduce((acc, p) => acc + p.unreadCount, 0);

  return (
    <div className={tab === 'REELS' ? 'min-h-screen bg-black pb-14' : 'min-h-screen bg-slate-50 pb-20'}>
      {/* Instagram-style Top App Bar */}
      <header
        className={`sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur ${
          tab === 'REELS' ? 'hidden md:block' : 'block'
        }`}
      >
        <div className="mx-auto flex h-14 max-w-2xl items-center justify-between px-3 sm:px-4">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              title="Back to Dashboard"
              className="flex h-9 w-9 items-center justify-center rounded-full text-slate-700 transition hover:bg-slate-100"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <span className="text-lg font-black tracking-tight text-slate-900">
              BNI <span className="text-brand-600">Media</span>
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowUpload('POST')}
              title="Create Post"
              className="flex h-9 w-9 items-center justify-center rounded-full text-slate-700 transition hover:bg-slate-100"
            >
              <PlusSquare className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setTab('MESSAGES')}
              title="Messages"
              className="relative flex h-9 w-9 items-center justify-center rounded-full text-slate-700 transition hover:bg-slate-100"
            >
              <Send className="h-5 w-5" />
              {totalUnread > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                  {totalUnread}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <main
        className={
          tab === 'REELS'
            ? 'mx-auto max-w-md px-0 pt-0'
            : tab === 'FEED'
              ? 'mx-auto max-w-xl px-0 pt-0 sm:px-4 sm:pt-3'
              : 'mx-auto max-w-2xl px-3 pt-3 sm:px-4'
        }
      >

      {error && (
        <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-xs font-medium text-red-700 ring-1 ring-red-200">
          {error}
        </div>
      )}

      {/* Stories Strip (Shown on Feed) */}
      {tab === 'FEED' && (
        <div className="flex items-center gap-3.5 overflow-x-auto border-b border-slate-100 bg-white px-3.5 py-3 scrollbar-none sm:mb-4 sm:rounded-2xl sm:border sm:border-slate-200">
          <button
            onClick={() => setShowUpload('STORY')}
            className="flex shrink-0 flex-col items-center gap-1.5"
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-dashed border-brand-500 bg-brand-50 text-brand-600 transition hover:bg-brand-100">
              <Plus className="h-5 w-5" />
            </div>
            <span className="text-[11px] font-medium text-slate-700">Your story</span>
          </button>

          {stories.map((s) => (
            <button
              key={s.id}
              onClick={() => setActiveStory(s)}
              className="flex shrink-0 flex-col items-center gap-1.5"
            >
              <div className="rounded-full bg-gradient-to-tr from-amber-400 via-rose-500 to-purple-600 p-[2.5px]">
                <div className="rounded-full bg-white p-[2px]">
                  {renderAvatar(s.author.fullName, s.author.profilePhotoUrl, 'h-14 w-14')}
                </div>
              </div>
              <span className="max-w-[68px] truncate text-[11px] font-medium text-slate-700">
                {s.author.fullName}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Search Tab (Instagram Member Search & Profile Viewer) */}
      {tab === 'SEARCH' ? (
        selectedSearchMember ? (
          (() => {
            const memberPosts = posts.filter(
              (p) => p.author.userId === selectedSearchMember.userId
            );
            const reelsCnt = memberPosts.filter((p) => p.postType === 'REEL').length;
            const postsCnt = memberPosts.filter((p) => p.postType === 'POST').length;
            const likesCnt = memberPosts.reduce((acc, p) => acc + p.likesCount, 0);

            return (
              <div className="mx-auto max-w-2xl space-y-5">
                <button
                  type="button"
                  onClick={() => setSelectedSearchMember(null)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to Search
                </button>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      {renderAvatar(
                        selectedSearchMember.fullName,
                        selectedSearchMember.profilePhotoUrl,
                        'h-16 w-16 sm:h-20 sm:w-20'
                      )}
                      <div>
                        <h2 className="text-lg font-extrabold text-slate-900">
                          {selectedSearchMember.fullName}
                        </h2>
                        <div className="text-xs text-slate-500">
                          {selectedSearchMember.businessName} • {selectedSearchMember.categoryName}
                        </div>
                        {selectedSearchMember.userId !== user?.id && (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedPartner({
                                userId: selectedSearchMember.userId,
                                fullName: selectedSearchMember.fullName,
                                businessName: selectedSearchMember.businessName,
                                categoryName: selectedSearchMember.categoryName,
                                profilePhotoUrl: selectedSearchMember.profilePhotoUrl,
                                unreadCount: 0,
                              });
                              setMobileChatOpen(true);
                              setTab('MESSAGES');
                            }}
                            className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-brand-700"
                          >
                            <Send className="h-3.5 w-3.5" />
                            Message
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid w-full grid-cols-3 gap-2 border-t border-slate-100 pt-3 text-center sm:w-auto sm:border-t-0 sm:pt-0 sm:gap-6">
                      <div>
                        <div className="text-base font-extrabold text-slate-900">{postsCnt}</div>
                        <div className="text-[11px] text-slate-500">Posts</div>
                      </div>
                      <div>
                        <div className="text-base font-extrabold text-slate-900">{reelsCnt}</div>
                        <div className="text-[11px] text-slate-500">Reels</div>
                      </div>
                      <div>
                        <div className="text-base font-extrabold text-rose-600">{likesCnt}</div>
                        <div className="text-[11px] text-slate-500">Likes</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
                  <div className="mb-3 grid grid-cols-2 border-b border-slate-100">
                    <button
                      type="button"
                      onClick={() => setSearchMemberSubTab('POSTS')}
                      className={`flex items-center justify-center gap-1.5 border-b-2 pb-2.5 text-xs font-bold transition ${
                        searchMemberSubTab === 'POSTS'
                          ? 'border-slate-900 text-slate-900'
                          : 'border-transparent text-slate-400 hover:text-slate-700'
                      }`}
                    >
                      <ImageIcon className="h-3.5 w-3.5" />
                      Posts ({postsCnt})
                    </button>
                    <button
                      type="button"
                      onClick={() => setSearchMemberSubTab('REELS')}
                      className={`flex items-center justify-center gap-1.5 border-b-2 pb-2.5 text-xs font-bold transition ${
                        searchMemberSubTab === 'REELS'
                          ? 'border-slate-900 text-slate-900'
                          : 'border-transparent text-slate-400 hover:text-slate-700'
                      }`}
                    >
                      <Film className="h-3.5 w-3.5" />
                      Reels ({reelsCnt})
                    </button>
                  </div>

                  {(() => {
                    const filteredMemberPosts = memberPosts.filter((p) =>
                      searchMemberSubTab === 'REELS' ? p.postType === 'REEL' : p.postType === 'POST'
                    );
                    if (filteredMemberPosts.length === 0) {
                      return (
                        <div className="py-10 text-center text-xs text-slate-500">
                          {selectedSearchMember.fullName} hasn&apos;t uploaded any{' '}
                          {searchMemberSubTab === 'REELS' ? 'reels' : 'posts'} yet.
                        </div>
                      );
                    }
                    return (
                      <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                        {filteredMemberPosts.map((p) => {
                          const isVid =
                            p.postType === 'REEL' ||
                            (p.mediaMimeType && p.mediaMimeType.startsWith('video/'));
                          return (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => setProfilePreviewPost(p)}
                              className="group relative aspect-square overflow-hidden rounded-xl bg-slate-950 focus:outline-none"
                            >
                              {isVid ? (
                                <video
                                  src={p.mediaUrl}
                                  muted
                                  preload="metadata"
                                  className="h-full w-full object-cover transition group-hover:scale-105"
                                />
                              ) : (
                                <img
                                  src={p.mediaUrl}
                                  alt={p.caption || 'Post'}
                                  className="h-full w-full object-cover transition group-hover:scale-105"
                                />
                              )}
                              <span className="absolute right-1.5 top-1.5 rounded-md bg-black/60 p-1 text-white">
                                {isVid ? <Film className="h-3 w-3" /> : <ImageIcon className="h-3 w-3" />}
                              </span>
                              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/75 to-transparent px-2 py-1 text-[10px] font-bold text-white">
                                <span>♥ {p.likesCount}</span>
                                <span>💬 {p.commentsCount}</span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    );
                  })()}
                </div>
              </div>
            );
          })()
        ) : (
          <div className="mx-auto max-w-2xl space-y-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                value={memberSearch}
                onChange={(e) => setMemberSearch(e.target.value)}
                placeholder="Search members by name, business, or category..."
                className="w-full rounded-2xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-800 shadow-xs focus:border-brand-600 focus:outline-none"
              />
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              {(() => {
                const q = memberSearch.trim().toLowerCase();
                const filtered = q
                  ? directoryMembers.filter(
                      (m) =>
                        m.fullName.toLowerCase().includes(q) ||
                        m.businessName.toLowerCase().includes(q) ||
                        m.categoryName.toLowerCase().includes(q)
                    )
                  : directoryMembers;

                if (filtered.length === 0) {
                  return (
                    <div className="p-8 text-center text-xs text-slate-500">
                      No matching members found.
                    </div>
                  );
                }

                return (
                  <div className="divide-y divide-slate-100">
                    {filtered.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setSelectedSearchMember(m)}
                        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-slate-50"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          {renderAvatar(m.fullName, m.profilePhotoUrl, 'h-11 w-11')}
                          <div className="min-w-0">
                            <div className="truncate text-sm font-bold text-slate-900">
                              {m.fullName}
                            </div>
                            <div className="truncate text-xs text-slate-500">
                              {m.businessName} • {m.categoryName}
                            </div>
                          </div>
                        </div>
                        <ChevronRight className="h-4 w-4 shrink-0 text-slate-300" />
                      </button>
                    ))}
                  </div>
                );
              })()}
            </div>
          </div>
        )
      ) : tab === 'PROFILE' ? (
        (() => {
          const myPosts = posts.filter((p) => p.author.userId === user?.id);
          const myReelsCount = myPosts.filter((p) => p.postType === 'REEL').length;
          const myPhotosCount = myPosts.filter((p) => p.postType === 'POST').length;
          const myLikesTotal = myPosts.reduce((acc, p) => acc + p.likesCount, 0);
          const myAuthor = myPosts[0]?.author;

          return (
            <div className="mx-auto max-w-2xl space-y-5">
              {/* Profile Header Card */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    {renderAvatar(
                      user?.fullName || 'Member',
                      myAuthor?.profilePhotoUrl,
                      'h-16 w-16 sm:h-20 sm:w-20'
                    )}
                    <div>
                      <h2 className="text-lg font-extrabold text-slate-900">{user?.fullName}</h2>
                      <div className="text-xs text-slate-500">
                        {myAuthor
                          ? `${myAuthor.businessName} • ${myAuthor.categoryName}`
                          : user?.email}
                      </div>
                      <Link
                        to="/profile"
                        className="mt-2 inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-bold text-slate-700 hover:bg-slate-100"
                      >
                        Edit Profile &amp; Photo
                      </Link>
                    </div>
                  </div>

                  <div className="grid w-full grid-cols-3 gap-2 border-t border-slate-100 pt-3 text-center sm:w-auto sm:border-t-0 sm:pt-0 sm:gap-6">
                    <div>
                      <div className="text-base font-extrabold text-slate-900">{myPhotosCount}</div>
                      <div className="text-[11px] text-slate-500">Posts</div>
                    </div>
                    <div>
                      <div className="text-base font-extrabold text-slate-900">{myReelsCount}</div>
                      <div className="text-[11px] text-slate-500">Reels</div>
                    </div>
                    <div>
                      <div className="text-base font-extrabold text-rose-600">{myLikesTotal}</div>
                      <div className="text-[11px] text-slate-500">Likes</div>
                    </div>
                  </div>
                </div>

                {/* Upload Actions Inside Profile (Instagram style) */}
                <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowUpload('POST')}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-3 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-brand-700"
                  >
                    <ImageIcon className="h-3.5 w-3.5" />
                    <span>+ Post</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowUpload('REEL')}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-slate-800"
                  >
                    <Film className="h-3.5 w-3.5 text-amber-400" />
                    <span>+ Reel</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowUpload('STORY')}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800 transition hover:bg-slate-100"
                  >
                    <Plus className="h-3.5 w-3.5 text-brand-600" />
                    <span>+ Story</span>
                  </button>
                </div>
              </div>

              {/* 3-Column Media Grid with Posts, Reels & Saved Sub-Tabs (Instagram style) */}
              <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
                <div className="mb-3 grid grid-cols-3 border-b border-slate-100">
                  <button
                    type="button"
                    onClick={() => setProfileSubTab('POSTS')}
                    className={`flex items-center justify-center gap-1.5 border-b-2 pb-2.5 text-xs font-bold transition ${
                      profileSubTab === 'POSTS'
                        ? 'border-slate-900 text-slate-900'
                        : 'border-transparent text-slate-400 hover:text-slate-700'
                    }`}
                  >
                    <ImageIcon className="h-3.5 w-3.5" />
                    Posts ({myPhotosCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => setProfileSubTab('REELS')}
                    className={`flex items-center justify-center gap-1.5 border-b-2 pb-2.5 text-xs font-bold transition ${
                      profileSubTab === 'REELS'
                        ? 'border-slate-900 text-slate-900'
                        : 'border-transparent text-slate-400 hover:text-slate-700'
                    }`}
                  >
                    <Film className="h-3.5 w-3.5" />
                    Reels ({myReelsCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => setProfileSubTab('SAVED')}
                    className={`flex items-center justify-center gap-1.5 border-b-2 pb-2.5 text-xs font-bold transition ${
                      profileSubTab === 'SAVED'
                        ? 'border-slate-900 text-slate-900'
                        : 'border-transparent text-slate-400 hover:text-slate-700'
                    }`}
                  >
                    <Bookmark className="h-3.5 w-3.5" />
                    Saved ({posts.filter((p) => p.savedByMe).length})
                  </button>
                </div>

                {(() => {
                  const gridPosts =
                    profileSubTab === 'SAVED'
                      ? posts.filter((p) => p.savedByMe)
                      : profileSubTab === 'REELS'
                      ? myPosts.filter((p) => p.postType === 'REEL')
                      : myPosts.filter((p) => p.postType === 'POST');
                  if (gridPosts.length === 0) {
                    return (
                      <div className="py-12 text-center">
                        <p className="text-sm font-bold text-slate-800">
                          {profileSubTab === 'SAVED'
                            ? 'No saved posts or reels yet'
                            : profileSubTab === 'REELS'
                            ? 'No reels uploaded yet'
                            : 'No posts uploaded yet'}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {profileSubTab === 'SAVED'
                            ? 'Tap the bookmark icon on any post or reel to save it here.'
                            : 'Tap + Post or + Reel above to upload!'}
                        </p>
                      </div>
                    );
                  }
                  return (
                    <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                      {gridPosts.map((p) => {
                        const isVid =
                          p.postType === 'REEL' ||
                          (p.mediaMimeType && p.mediaMimeType.startsWith('video/'));
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => setProfilePreviewPost(p)}
                            className="group relative aspect-square overflow-hidden rounded-xl bg-slate-950 focus:outline-none"
                          >
                            {isVid ? (
                              <video
                                src={p.mediaUrl}
                                muted
                                preload="metadata"
                                className="h-full w-full object-cover transition group-hover:scale-105"
                              />
                            ) : (
                              <img
                                src={p.mediaUrl}
                                alt={p.caption || 'Post'}
                                className="h-full w-full object-cover transition group-hover:scale-105"
                              />
                            )}
                            <span className="absolute right-1.5 top-1.5 rounded-md bg-black/60 p-1 text-white">
                              {isVid ? <Film className="h-3 w-3" /> : <ImageIcon className="h-3 w-3" />}
                            </span>
                            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/75 to-transparent px-2 py-1 text-[10px] font-bold text-white">
                              <span>♥ {p.likesCount}</span>
                              <span>💬 {p.commentsCount}</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>
            </div>
          );
        })()
      ) : tab === 'MESSAGES' ? (
        <div className="grid overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:grid-cols-3">
          {/* Inbox / Members List */}
          <div className={`${mobileChatOpen ? 'hidden md:block' : 'block'} border-slate-200 md:border-r`}>
            <div className="border-b border-slate-100 bg-slate-50 p-3">
              <div className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                Messages
              </div>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                <input
                  value={chatSearch}
                  onChange={(e) => setChatSearch(e.target.value)}
                  placeholder="Search member..."
                  className="w-full rounded-xl border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-800 focus:border-brand-600 focus:outline-none"
                />
              </div>
            </div>
            <div className="max-h-[460px] divide-y divide-slate-100 overflow-y-auto md:max-h-[470px]">
              {partners.filter(
                (p) =>
                  !chatSearch.trim() ||
                  p.fullName.toLowerCase().includes(chatSearch.trim().toLowerCase()) ||
                  p.categoryName.toLowerCase().includes(chatSearch.trim().toLowerCase())
              ).length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500">No members available.</div>
              ) : (
                partners
                  .filter(
                    (p) =>
                      !chatSearch.trim() ||
                      p.fullName.toLowerCase().includes(chatSearch.trim().toLowerCase()) ||
                      p.categoryName.toLowerCase().includes(chatSearch.trim().toLowerCase())
                  )
                  .map((p) => (
                    <button
                      key={p.userId}
                      onClick={() => {
                        setSelectedPartner(p);
                        setMobileChatOpen(true);
                      }}
                      className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition ${
                        selectedPartner?.userId === p.userId ? 'bg-sky-50/80' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        {renderAvatar(p.fullName, p.profilePhotoUrl, 'h-10 w-10')}
                        <div className="min-w-0">
                          <div className="truncate text-sm font-bold text-slate-900">{p.fullName}</div>
                          <div className="truncate text-[11px] text-slate-500">
                            {p.businessName} • {p.categoryName}
                          </div>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        {p.unreadCount > 0 && (
                          <span className="rounded-full bg-brand-600 px-2 py-0.5 text-[10px] font-bold text-white">
                            {p.unreadCount}
                          </span>
                        )}
                        <ChevronRight className="h-4 w-4 text-slate-300 md:hidden" />
                      </div>
                    </button>
                  ))
              )}
            </div>
          </div>

          {/* Chat Thread */}
          <div className={`${mobileChatOpen ? 'flex' : 'hidden md:flex'} h-[480px] flex-col md:col-span-2 md:h-[540px]`}>
            {selectedPartner ? (
              <>
                <div className="flex items-center gap-3 border-b border-slate-100 bg-slate-50/80 px-4 py-3">
                  <button
                    type="button"
                    onClick={() => setMobileChatOpen(false)}
                    className="rounded-lg p-1 text-slate-600 hover:bg-slate-200 md:hidden"
                    aria-label="Back to messages"
                  >
                    <ArrowLeft className="h-5 w-5" />
                  </button>
                  {renderAvatar(selectedPartner.fullName, selectedPartner.profilePhotoUrl, 'h-9 w-9')}
                  <div>
                    <div className="text-sm font-bold text-slate-900">{selectedPartner.fullName}</div>
                    <div className="text-[11px] text-slate-500">
                      {selectedPartner.businessName} • {selectedPartner.categoryName}
                    </div>
                  </div>
                </div>

                <div className="flex-1 space-y-2.5 overflow-y-auto bg-slate-50/50 p-4">
                  {messages.length === 0 ? (
                    <div className="py-12 text-center text-xs text-slate-400">
                      Say hello to {selectedPartner.fullName}!
                    </div>
                  ) : (
                    messages.map((m) => {
                      const mine = m.senderUserId === user?.id;
                      return (
                        <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                          <div
                            className={`max-w-[78%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed shadow-2xs ${
                              mine
                                ? 'bg-slate-900 text-white'
                                : 'border border-slate-200 bg-white text-slate-800'
                            }`}
                          >
                            <div>{m.content}</div>
                            <div
                              className={`mt-1 text-[10px] ${
                                mine ? 'text-slate-400' : 'text-slate-400'
                              }`}
                            >
                              {new Date(m.createdAt).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                <form
                  onSubmit={handleSendMessage}
                  className="flex items-center gap-2 border-t border-slate-200 bg-white p-3"
                >
                  <input
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    placeholder={`Message ${selectedPartner.fullName}...`}
                    className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-brand-600 focus:bg-white focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Send
                  </button>
                </form>
              </>
            ) : (
              <div className="flex flex-1 items-center justify-center text-xs text-slate-400">
                Select a member to start messaging
              </div>
            )}
          </div>
        </div>
      ) : loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Loading {tab.toLowerCase()}...
        </div>
      ) : posts.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
            {tab === 'REELS' ? <Film className="h-6 w-6" /> : <ImageIcon className="h-6 w-6" />}
          </div>
          <h3 className="mt-3 text-sm font-bold text-slate-900">
            {tab === 'REELS' ? 'No reels uploaded yet' : 'No posts yet'}
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Share your business posters, offers, or reels with fellow BNI Sadhum members!
          </p>
        </div>
      ) : tab === 'REELS' ? (
        /* Instagram-style Vertical Snap-Scroll Reels Player */
        <div className="relative mx-auto max-w-md">
          <div
            ref={reelsContainerRef}
            onScroll={(e) => {
              const el = e.currentTarget;
              const idx = Math.round(el.scrollTop / Math.max(el.clientHeight, 1));
              if (idx !== activeReelIdx) setActiveReelIdx(idx);
            }}
            className="h-[calc(100dvh-3.5rem)] md:my-2 md:h-[calc(100vh-8.5rem)] snap-y snap-mandatory overflow-y-auto bg-black md:rounded-3xl md:shadow-2xl scrollbar-none"
          >
            {posts.map((p, idx) => {
              const canDelete = isAdmin || p.author.userId === user?.id;
              const isPaused = !!pausedReels[p.id];
              return (
                <div
                  key={p.id}
                  className="relative flex h-full w-full shrink-0 snap-start items-center justify-center overflow-hidden bg-black"
                >
                  <video
                    ref={(el) => {
                      videoRefs.current[p.id] = el;
                    }}
                    src={p.mediaUrl}
                    preload="auto"
                    autoPlay={idx === activeReelIdx}
                    loop
                    muted={reelMuted}
                    playsInline
                    onClick={(e) => {
                      const vid = e.currentTarget;
                      if (vid.paused) {
                        vid.play().catch(() => {});
                        setPausedReels((prev) => ({ ...prev, [p.id]: false }));
                      } else {
                        vid.pause();
                        setPausedReels((prev) => ({ ...prev, [p.id]: true }));
                      }
                    }}
                    className="h-full w-full cursor-pointer object-contain"
                  />

                  {/* Top-Left Quick + Reel button */}
                  <button
                    type="button"
                    onClick={() => setShowUpload('REEL')}
                    className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/50 px-3 py-1.5 text-[11px] font-bold text-white backdrop-blur hover:bg-black/75"
                  >
                    <Plus className="h-3.5 w-3.5 text-amber-400" />
                    Reel
                  </button>

                  {isPaused && (
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/20">
                      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur">
                        <Play className="ml-1 h-8 w-8 fill-white" />
                      </div>
                    </div>
                  )}

                  {/* Top-Right Controls: Counter & Sound */}
                  <div className="absolute right-3 top-3 flex items-center gap-2">
                    <span className="rounded-full bg-black/50 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur">
                      {idx + 1} / {posts.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => setReelMuted(!reelMuted)}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur hover:bg-black/75"
                      title={reelMuted ? 'Unmute' : 'Mute'}
                    >
                      {reelMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                    </button>
                  </div>

                  {/* Right-Side Instagram Action Rail */}
                  <div className="absolute bottom-20 right-3 z-10 flex flex-col items-center gap-4 text-white">
                    <button
                      type="button"
                      onClick={() => handleLike(p.id)}
                      className="flex flex-col items-center gap-1"
                    >
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-black/45 backdrop-blur">
                        <Heart
                          className={`h-5 w-5 ${
                            p.likedByMe ? 'fill-rose-500 text-rose-500' : 'text-white'
                          }`}
                        />
                      </span>
                      <span className="text-[11px] font-bold">{p.likesCount}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setReelCommentPost(p)}
                      className="flex flex-col items-center gap-1"
                    >
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-black/45 backdrop-blur">
                        <MessageCircle className="h-5 w-5 text-white" />
                      </span>
                      <span className="text-[11px] font-bold">{p.commentsCount}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSave(p.id)}
                      className="flex flex-col items-center gap-1"
                      title="Save Reel"
                    >
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-black/45 backdrop-blur">
                        <Bookmark
                          className={`h-5 w-5 ${
                            p.savedByMe ? 'fill-amber-400 text-amber-400' : 'text-white'
                          }`}
                        />
                      </span>
                      <span className="text-[10px] font-semibold">Save</span>
                    </button>

                    <a
                      href={`${p.mediaUrl}?download=true`}
                      download
                      className="flex flex-col items-center gap-1"
                      title="Download Reel"
                    >
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-black/45 backdrop-blur">
                        <Download className="h-5 w-5 text-white" />
                      </span>
                      <span className="text-[10px] font-semibold">Save File</span>
                    </a>

                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => handleDeletePost(p.id)}
                        className="flex h-9 w-9 items-center justify-center rounded-full bg-black/45 text-rose-400 backdrop-blur hover:bg-rose-600 hover:text-white"
                        title="Delete Reel"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  {/* Bottom-Left Author & Caption Overlay */}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-4 pr-16 text-white">
                    <div className="flex items-center gap-2.5">
                      {renderAvatar(p.author.fullName, p.author.profilePhotoUrl, 'h-9 w-9')}
                      <div>
                        <div className="text-sm font-bold">{p.author.fullName}</div>
                        <div className="text-[11px] text-amber-300">
                          {p.author.businessName} • {p.author.categoryName}
                        </div>
                      </div>
                    </div>
                    {p.caption && (
                      <p className="mt-2 line-clamp-2 text-xs text-slate-100">{p.caption}</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop Prev / Next Reel Arrows */}
          {posts.length > 1 && (
            <div className="mt-3 hidden items-center justify-center gap-3 md:flex">
              <button
                type="button"
                disabled={activeReelIdx === 0}
                onClick={() => {
                  const el = reelsContainerRef.current;
                  if (el) el.scrollBy({ top: -el.clientHeight, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 shadow-xs hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronUp className="h-4 w-4" />
                Prev Reel
              </button>
              <button
                type="button"
                disabled={activeReelIdx >= posts.length - 1}
                onClick={() => {
                  const el = reelsContainerRef.current;
                  if (el) el.scrollBy({ top: el.clientHeight, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 shadow-xs hover:bg-slate-50 disabled:opacity-40"
              >
                Next Reel
                <ChevronDown className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Reel Comments Sheet Modal */}
          {reelCommentPost && (
            <div
              className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 sm:items-center sm:p-4"
              onClick={() => setReelCommentPost(null)}
            >
              <div
                className="w-full max-w-md rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-3">
                  <span className="text-sm font-bold text-slate-900">
                    Comments ({posts.find((x) => x.id === reelCommentPost.id)?.commentsCount ?? reelCommentPost.commentsCount})
                  </span>
                  <button
                    onClick={() => setReelCommentPost(null)}
                    className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="max-h-60 space-y-2.5 overflow-y-auto">
                  {(posts.find((x) => x.id === reelCommentPost.id)?.comments || []).length === 0 ? (
                    <div className="py-6 text-center text-xs text-slate-400">
                      No comments yet. Be the first!
                    </div>
                  ) : (
                    (posts.find((x) => x.id === reelCommentPost.id)?.comments || []).map((c) => (
                      <div key={c.id} className="text-xs text-slate-700">
                        <span className="mr-1.5 font-bold text-slate-900">{c.authorName}</span>
                        {c.content}
                      </div>
                    ))
                  )}
                </div>

                <div className="mt-4 flex gap-2 border-t border-slate-100 pt-3">
                  <input
                    value={commentInputs[reelCommentPost.id] || ''}
                    onChange={(e) =>
                      setCommentInputs((prev) => ({ ...prev, [reelCommentPost.id]: e.target.value }))
                    }
                    placeholder="Add a comment..."
                    className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs focus:border-brand-600 focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddComment(reelCommentPost.id)}
                    className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700"
                  >
                    Post
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="mx-auto grid max-w-xl gap-0 sm:gap-5">
          {posts.map((p) => {
            const isVideo =
              p.postType === 'REEL' || (p.mediaMimeType && p.mediaMimeType.startsWith('video/'));
            const canDelete = isAdmin || p.author.userId === user?.id;

            return (
              <article
                key={p.id}
                className="overflow-hidden border-b border-slate-100 bg-white sm:rounded-2xl sm:border sm:border-slate-200 sm:shadow-sm"
              >
                {/* Author Header */}
                <div className="flex items-center justify-between px-3.5 py-2.5">
                  <div className="flex items-center gap-2.5">
                    {renderAvatar(p.author.fullName, p.author.profilePhotoUrl, 'h-8 w-8')}
                    <div>
                      <div className="text-[13px] font-bold leading-tight text-slate-900">
                        {p.author.fullName}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {p.author.businessName} • {p.author.categoryName}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    {canDelete && (
                      <button
                        onClick={() => handleDeletePost(p.id)}
                        title="Delete post"
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Media */}
                <div className="relative bg-black">
                  {isVideo ? (
                    <>
                      <video
                        ref={(el) => {
                          feedVideoRefs.current[p.id] = el;
                        }}
                        src={p.mediaUrl}
                        loop
                        muted={reelMuted}
                        playsInline
                        onClick={(e) => {
                          const vid = e.currentTarget;
                          if (vid.paused) {
                            Object.values(feedVideoRefs.current).forEach((other) => {
                              if (other && other !== vid) other.pause();
                            });
                            vid.play().catch(() => {});
                          } else {
                            vid.pause();
                          }
                        }}
                        className="mx-auto max-h-[540px] w-full cursor-pointer object-contain"
                      />
                      <button
                        type="button"
                        onClick={() => setReelMuted(!reelMuted)}
                        className="absolute bottom-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur"
                        title={reelMuted ? 'Unmute' : 'Mute'}
                      >
                        {reelMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                      </button>
                    </>
                  ) : (
                    <img
                      src={p.mediaUrl}
                      alt={p.caption || 'BNI Media post'}
                      className="mx-auto max-h-[540px] w-full object-contain"
                    />
                  )}
                </div>

                {/* Action Bar */}
                <div className="flex items-center justify-between px-3.5 py-2.5">
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => handleLike(p.id)}
                      className={`inline-flex items-center gap-1.5 text-xs font-bold transition ${
                        p.likedByMe ? 'text-rose-600' : 'text-slate-800 hover:text-rose-600'
                      }`}
                    >
                      <Heart className={`h-6 w-6 ${p.likedByMe ? 'fill-rose-600' : ''}`} />
                      {p.likesCount > 0 && <span>{p.likesCount}</span>}
                    </button>

                    <button
                      onClick={() =>
                        setOpenComments((prev) => ({ ...prev, [p.id]: !prev[p.id] }))
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800 hover:text-slate-950"
                    >
                      <MessageCircle className="h-6 w-6" />
                      {p.commentsCount > 0 && <span>{p.commentsCount}</span>}
                    </button>

                    <a
                      href={`${p.mediaUrl}?download=true`}
                      download
                      title="Download"
                      className="inline-flex items-center text-slate-800 hover:text-slate-950"
                    >
                      <Download className="h-5 w-5" />
                    </a>
                  </div>

                  <button
                    onClick={() => handleSave(p.id)}
                    title={p.savedByMe ? 'Remove from Saved' : 'Save'}
                    className={`p-1 transition ${
                      p.savedByMe ? 'text-amber-500' : 'text-slate-800 hover:text-slate-950'
                    }`}
                  >
                    <Bookmark className={`h-6 w-6 ${p.savedByMe ? 'fill-amber-500' : ''}`} />
                  </button>
                </div>

                {/* Caption + Instagram-style Toggleable Comments */}
                {(p.caption || p.commentsCount > 0 || openComments[p.id]) && (
                  <div className="px-4 pb-3.5 pt-1">
                    {p.caption && (
                      <p className="text-sm text-slate-800">
                        <span className="mr-1.5 font-bold">{p.author.fullName}</span>
                        {p.caption}
                      </p>
                    )}

                    {p.commentsCount > 0 && !openComments[p.id] && (
                      <button
                        type="button"
                        onClick={() =>
                          setOpenComments((prev) => ({ ...prev, [p.id]: true }))
                        }
                        className="mt-1 text-xs font-medium text-slate-500 hover:text-slate-800"
                      >
                        View all {p.commentsCount} {p.commentsCount === 1 ? 'comment' : 'comments'}
                      </button>
                    )}

                    {openComments[p.id] && (
                      <div className="mt-2.5 space-y-2 border-t border-slate-100 pt-2.5">
                        {p.comments.map((c) => (
                          <div key={c.id} className="text-xs text-slate-700">
                            <span className="mr-1.5 font-bold text-slate-900">{c.authorName}</span>
                            {c.content}
                          </div>
                        ))}
                        <div className="mt-2 flex gap-2 pt-1">
                          <input
                            value={commentInputs[p.id] || ''}
                            onChange={(e) =>
                              setCommentInputs((prev) => ({ ...prev, [p.id]: e.target.value }))
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleAddComment(p.id);
                              }
                            }}
                            placeholder="Add a comment..."
                            className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs focus:border-brand-600 focus:bg-white focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleAddComment(p.id)}
                            className="rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
                          >
                            Post
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div className="px-4 pb-3 text-[10px] font-medium uppercase tracking-wide text-slate-400">
                  {new Date(p.createdAt).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                  })}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Instagram-Style Full-Screen Story Creator */}
      {showUpload === 'STORY' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/95 p-3 backdrop-blur-md sm:p-6"
          onClick={() => {
            setShowUpload(null);
            setUploadFile(null);
            setUploadCaption('');
          }}
        >
          <form
            onSubmit={handleUploadSubmit}
            onClick={(e) => e.stopPropagation()}
            className="relative flex h-[85vh] max-h-[680px] w-full max-w-sm flex-col overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-b from-[#0f172a] via-[#111827] to-black text-white shadow-2xl"
          >
            {/* Top Bar */}
            <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between bg-gradient-to-b from-black/70 to-transparent px-4 py-3.5">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-amber-400" />
                <span className="text-xs font-bold tracking-wide text-white">Add to Story</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowUpload(null);
                  setUploadFile(null);
                  setUploadCaption('');
                }}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur hover:bg-black/80"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Live Story Preview Canvas */}
            <div className="relative flex flex-1 items-center justify-center overflow-hidden">
              {uploadFile ? (
                uploadFile.type.startsWith('video/') ? (
                  <video
                    src={URL.createObjectURL(uploadFile)}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <img
                    src={URL.createObjectURL(uploadFile)}
                    alt="Story preview"
                    className="h-full w-full object-cover"
                  />
                )
              ) : (
                <label className="flex cursor-pointer flex-col items-center justify-center px-6 text-center">
                  <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-tr from-amber-400 via-rose-500 to-purple-600 p-0.5 shadow-lg">
                    <div className="flex h-full w-full items-center justify-center rounded-full bg-slate-900">
                      <ImageIcon className="h-8 w-8 text-amber-400" />
                    </div>
                  </div>
                  <span className="mt-4 text-sm font-extrabold text-white">
                    Tap to choose Photo or Video
                  </span>
                  <span className="mt-1 text-xs text-slate-400">
                    Visible for 24 hours to all BNI Sadhum members
                  </span>
                  <input
                    type="file"
                    required
                    accept="image/*,video/*"
                    className="hidden"
                    onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                  />
                </label>
              )}

              {uploadCaption && uploadFile && (
                <div className="pointer-events-none absolute inset-x-4 bottom-24 rounded-xl bg-black/55 px-3 py-2 text-center text-xs font-medium text-white backdrop-blur">
                  {uploadCaption}
                </div>
              )}
            </div>

            {/* Bottom Controls */}
            <div className="relative z-20 space-y-2.5 border-t border-white/10 bg-black/80 p-3.5 backdrop-blur-md">
              <div className="flex items-center gap-2">
                <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/20">
                  <ImageIcon className="h-3.5 w-3.5 text-amber-400" />
                  <span>{uploadFile ? 'Change' : 'Gallery'}</span>
                  <input
                    type="file"
                    accept="image/*,video/*"
                    className="hidden"
                    onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                  />
                </label>
                <input
                  type="text"
                  placeholder="Add a caption to your story..."
                  value={uploadCaption}
                  onChange={(e) => setUploadCaption(e.target.value)}
                  className="flex-1 rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs text-white placeholder:text-slate-400 focus:border-amber-400 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={uploading || !uploadFile}
                className="w-full rounded-xl bg-gradient-to-r from-amber-400 via-rose-500 to-brand-600 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg transition hover:opacity-95 disabled:opacity-40"
              >
                {uploading ? 'Sharing Story...' : 'Share to Story →'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Upload Modal (Post / Reel) */}
      {(showUpload === 'POST' || showUpload === 'REEL') && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
          onClick={() => {
            setShowUpload(null);
            setUploadFile(null);
            setUploadCaption('');
          }}
        >
          <form
            onSubmit={handleUploadSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-slate-900">
                {showUpload === 'REEL' ? 'Upload Business Reel' : 'Create Post / Poster'}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setShowUpload(null);
                  setUploadFile(null);
                  setUploadCaption('');
                }}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <label className="flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-5 text-center transition hover:border-brand-500">
              {uploadFile ? (
                uploadFile.type.startsWith('video/') ? (
                  <video
                    src={URL.createObjectURL(uploadFile)}
                    controls
                    className="max-h-52 w-full rounded-xl bg-black object-contain"
                  />
                ) : (
                  <img
                    src={URL.createObjectURL(uploadFile)}
                    alt="Preview"
                    className="max-h-52 w-full rounded-xl object-contain"
                  />
                )
              ) : (
                <>
                  {showUpload === 'REEL' ? (
                    <Film className="h-8 w-8 text-brand-600" />
                  ) : (
                    <ImageIcon className="h-8 w-8 text-brand-600" />
                  )}
                  <span className="mt-2 text-xs font-bold text-slate-700">
                    {showUpload === 'REEL'
                      ? 'Choose MP4 / WebM video (max 50MB)'
                      : 'Choose Image / Poster or Video'}
                  </span>
                </>
              )}
              <input
                type="file"
                required
                accept={showUpload === 'REEL' ? 'video/*' : 'image/*,video/*'}
                className="hidden"
                onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
              />
            </label>

            <textarea
              rows={2}
              placeholder="Write a caption..."
              value={uploadCaption}
              onChange={(e) => setUploadCaption(e.target.value)}
              className="mt-4 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
            />

            <button
              type="submit"
              disabled={uploading || !uploadFile}
              className="mt-4 w-full rounded-xl bg-brand-600 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-brand-700 disabled:opacity-60"
            >
              {uploading ? 'Uploading...' : 'Publish Now'}
            </button>
          </form>
        </div>
      )}

      {/* Full-Screen Instagram / WhatsApp Story Viewer */}
      {activeStory && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black sm:bg-slate-950/95 sm:p-4 sm:backdrop-blur-md"
          onClick={() => setActiveStory(null)}
        >
          <div
            className="relative flex h-full w-full max-w-md flex-col justify-center overflow-hidden bg-black sm:h-[90vh] sm:rounded-3xl sm:border sm:border-white/15 sm:shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Segmented Progress Bars */}
            <div className="absolute inset-x-0 top-0 z-30 bg-gradient-to-b from-black/80 via-black/40 to-transparent px-3 pb-6 pt-3">
              <div className="mb-3 flex gap-1">
                {stories.map((s, idx) => (
                  <div key={s.id} className="h-0.5 flex-1 overflow-hidden rounded-full bg-white/30">
                    <div
                      className="h-full bg-white transition-all duration-75"
                      style={{
                        width:
                          idx < activeStoryIdx
                            ? '100%'
                            : idx === activeStoryIdx
                            ? `${storyProgress}%`
                            : '0%',
                      }}
                    />
                  </div>
                ))}
              </div>

              {/* Floating Author Header */}
              <div className="flex items-center justify-between text-white">
                <div className="flex items-center gap-2.5">
                  {renderAvatar(activeStory.author.fullName, activeStory.author.profilePhotoUrl, 'h-9 w-9')}
                  <div>
                    <div className="text-xs font-bold drop-shadow">{activeStory.author.fullName}</div>
                    <div className="text-[10px] text-slate-300 drop-shadow">
                      {new Date(activeStory.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={`${activeStory.mediaUrl}?download=true`}
                    download
                    onClick={(e) => e.stopPropagation()}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur hover:bg-black/70"
                    title="Download Story"
                  >
                    <Download className="h-4 w-4" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setActiveStory(null)}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur hover:bg-black/70"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Tap Left / Right Navigation Zones */}
            {!activeStory.mediaMimeType?.startsWith('video/') && (
              <>
                <button
                  type="button"
                  aria-label="Previous story"
                  onClick={goPrevStory}
                  className="absolute inset-y-16 left-0 z-20 w-[30%] cursor-pointer focus:outline-none"
                />
                <button
                  type="button"
                  aria-label="Next story"
                  onClick={goNextStory}
                  className="absolute inset-y-16 right-0 z-20 w-[70%] cursor-pointer focus:outline-none"
                />
              </>
            )}

            {/* Full-Screen Media */}
            {activeStory.mediaMimeType?.startsWith('video/') ? (
              <video
                src={activeStory.mediaUrl}
                controls
                autoPlay
                playsInline
                onEnded={goNextStory}
                className="h-full w-full object-contain"
              />
            ) : (
              <img
                src={activeStory.mediaUrl}
                alt={activeStory.caption || 'Story'}
                className="h-full w-full object-contain"
              />
            )}

            {/* Floating Bottom Caption & Reply Bar */}
            <div className="absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-black/95 via-black/70 to-transparent px-4 pb-5 pt-10">
              {activeStory.caption && (
                <div className="mb-3 text-center text-sm font-medium text-white">
                  {activeStory.caption}
                </div>
              )}

              {activeStory.author.userId !== user?.id ? (
                <div className="space-y-2">
                  {storyReplySent && (
                    <div className="text-center text-xs font-bold text-emerald-400">
                      Reply sent to {activeStory.author.fullName} ✓
                    </div>
                  )}
                  <div className="flex items-center justify-center gap-3">
                    {['👏', '🔥', '❤️'].map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() => sendStoryReply(emoji)}
                        className="rounded-full bg-white/15 px-3 py-1 text-base transition hover:scale-110 hover:bg-white/25"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      sendStoryReply(storyReply);
                    }}
                    className="flex items-center gap-2"
                  >
                    <input
                      value={storyReply}
                      onFocus={() => setStoryPaused(true)}
                      onBlur={() => setStoryPaused(false)}
                      onChange={(e) => setStoryReply(e.target.value)}
                      placeholder={`Reply to ${activeStory.author.fullName}...`}
                      className="flex-1 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs text-white placeholder:text-slate-300 backdrop-blur focus:border-amber-400 focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={!storyReply.trim()}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white transition hover:bg-brand-700 disabled:opacity-40"
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  </form>
                </div>
              ) : (
                <div className="text-center text-[11px] text-slate-400">
                  Your 24h Story
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Preview Modal for Any Profile / Search Grid Item */}
      {profilePreviewPost && (() => {
        const livePost = posts.find((x) => x.id === profilePreviewPost.id) || profilePreviewPost;
        const isReelPreview =
          livePost.postType === 'REEL' || !!livePost.mediaMimeType?.startsWith('video/');

        if (isReelPreview) {
          const authorReels = posts.filter(
            (x) =>
              x.author.userId === livePost.author.userId &&
              (x.postType === 'REEL' || !!x.mediaMimeType?.startsWith('video/'))
          );
          const list = authorReels.length > 0 ? authorReels : [livePost];

          return (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black sm:bg-slate-950/95 sm:p-4 sm:backdrop-blur-md"
              onClick={() => setProfilePreviewPost(null)}
            >
              <div
                className="relative h-full w-full max-w-md overflow-hidden bg-black sm:h-[90vh] sm:rounded-3xl sm:border sm:border-white/15 sm:shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Top-Right Controls: Counter + Mute + Close */}
                <div className="absolute right-3 top-3 z-30 flex items-center gap-2">
                  <span className="rounded-full bg-black/50 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur">
                    {profileReelIdx + 1} / {list.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => setReelMuted(!reelMuted)}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur hover:bg-black/80"
                    title={reelMuted ? 'Unmute' : 'Mute'}
                  >
                    {reelMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setProfilePreviewPost(null)}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur hover:bg-black/80"
                    aria-label="Close Reel"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Vertical Snap-Scroll Container for All Member Reels */}
                <div
                  ref={profileReelsRef}
                  onScroll={(e) => {
                    const el = e.currentTarget;
                    const idx = Math.round(el.scrollTop / Math.max(el.clientHeight, 1));
                    if (idx !== profileReelIdx) setProfileReelIdx(idx);
                  }}
                  className="h-full w-full snap-y snap-mandatory overflow-y-auto scrollbar-none"
                >
                  {list.map((reelItem, idx) => (
                    <div
                      key={reelItem.id}
                      className="relative flex h-full w-full shrink-0 snap-start items-center justify-center bg-black"
                    >
                      <video
                        ref={(el) => {
                          profileVideoRefs.current[reelItem.id] = el;
                        }}
                        src={reelItem.mediaUrl}
                        preload="auto"
                        autoPlay={idx === profileReelIdx}
                        loop
                        muted={reelMuted}
                        playsInline
                        onLoadedData={(e) => {
                          if (idx === profileReelIdx) {
                            e.currentTarget.play().catch(() => {});
                          }
                        }}
                        onClick={(e) => {
                          const vid = e.currentTarget;
                          if (vid.paused) vid.play().catch(() => {});
                          else vid.pause();
                        }}
                        className="h-full w-full cursor-pointer object-contain"
                      />

                      {/* Right-Side Action Rail */}
                      <div className="absolute bottom-20 right-3 z-20 flex flex-col items-center gap-4 text-white">
                        <button
                          type="button"
                          onClick={() => handleLike(reelItem.id)}
                          className="flex flex-col items-center gap-1"
                        >
                          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-black/45 backdrop-blur">
                            <Heart
                              className={`h-5 w-5 ${
                                reelItem.likedByMe ? 'fill-rose-500 text-rose-500' : 'text-white'
                              }`}
                            />
                          </span>
                          <span className="text-[11px] font-bold">{reelItem.likesCount}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setReelCommentPost(reelItem)}
                          className="flex flex-col items-center gap-1"
                        >
                          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-black/45 backdrop-blur">
                            <MessageCircle className="h-5 w-5 text-white" />
                          </span>
                          <span className="text-[11px] font-bold">{reelItem.commentsCount}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleSave(reelItem.id)}
                          className="flex flex-col items-center gap-1"
                        >
                          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-black/45 backdrop-blur">
                            <Bookmark
                              className={`h-5 w-5 ${
                                reelItem.savedByMe ? 'fill-amber-400 text-amber-400' : 'text-white'
                              }`}
                            />
                          </span>
                          <span className="text-[10px] font-semibold">Save</span>
                        </button>

                        <a
                          href={`${reelItem.mediaUrl}?download=true`}
                          download
                          className="flex flex-col items-center gap-1"
                        >
                          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-black/45 backdrop-blur">
                            <Download className="h-5 w-5 text-white" />
                          </span>
                          <span className="text-[10px] font-semibold">Save File</span>
                        </a>
                      </div>

                      {/* Bottom-Left Author Overlay */}
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-4 pr-16 text-white">
                        <div className="flex items-center gap-2.5">
                          {renderAvatar(reelItem.author.fullName, reelItem.author.profilePhotoUrl, 'h-9 w-9')}
                          <div>
                            <div className="text-sm font-bold">{reelItem.author.fullName}</div>
                            <div className="text-[11px] text-amber-300">
                              {reelItem.author.businessName} • {reelItem.author.categoryName}
                            </div>
                          </div>
                        </div>
                        {reelItem.caption && (
                          <p className="mt-2 line-clamp-2 text-xs text-slate-100">{reelItem.caption}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        }

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
            onClick={() => setProfilePreviewPost(null)}
          >
            <div
              className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                <div className="flex items-center gap-2.5">
                  {renderAvatar(livePost.author.fullName, livePost.author.profilePhotoUrl, 'h-8 w-8')}
                  <div>
                    <div className="text-xs font-bold text-slate-900">{livePost.author.fullName}</div>
                    <div className="text-[10px] font-semibold uppercase text-slate-400">
                      {livePost.postType}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setProfilePreviewPost(null)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="bg-black">
                <img
                  src={livePost.mediaUrl}
                  alt={livePost.caption || 'Post'}
                  className="max-h-[60vh] w-full object-contain"
                />
              </div>
              <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3">
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => handleLike(livePost.id)}
                    className={`inline-flex items-center gap-1 text-xs font-bold ${
                      livePost.likedByMe ? 'text-rose-600' : 'text-slate-600'
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${livePost.likedByMe ? 'fill-rose-600' : ''}`} />
                    <span>{livePost.likesCount}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSave(livePost.id)}
                    className={`inline-flex items-center gap-1 text-xs font-bold ${
                      livePost.savedByMe ? 'text-amber-600' : 'text-slate-600'
                    }`}
                  >
                    <Bookmark className={`h-4 w-4 ${livePost.savedByMe ? 'fill-amber-500' : ''}`} />
                    <span>{livePost.savedByMe ? 'Saved' : 'Save'}</span>
                  </button>
                </div>
                <a
                  href={`${livePost.mediaUrl}?download=true`}
                  download
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download
                </a>
              </div>
              {livePost.caption && (
                <div className="border-t border-slate-100 px-4 py-3 text-xs text-slate-700">
                  {livePost.caption}
                </div>
              )}
            </div>
          </div>
        );
      })()}
      </main>

      {/* Instagram-style Fixed Bottom Navigation Bar */}
      <nav
        className={`fixed inset-x-0 bottom-0 z-30 border-t backdrop-blur ${
          tab === 'REELS'
            ? 'border-white/15 bg-black/95 text-white'
            : 'border-slate-200 bg-white/95'
        }`}
      >
        <div className="mx-auto grid h-14 max-w-2xl grid-cols-5">
          <button
            type="button"
            onClick={() => setTab('FEED')}
            className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition ${
              tab === 'FEED'
                ? 'text-slate-900'
                : tab === 'REELS'
                  ? 'text-zinc-400 hover:text-white'
                  : 'text-slate-400 hover:text-slate-700'
            }`}
          >
            <Home className={`h-5 w-5 ${tab === 'FEED' ? 'stroke-[2.5]' : ''}`} />
            <span>Feed</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('SEARCH')}
            className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition ${
              tab === 'SEARCH'
                ? 'text-slate-900'
                : tab === 'REELS'
                  ? 'text-zinc-400 hover:text-white'
                  : 'text-slate-400 hover:text-slate-700'
            }`}
          >
            <Search className={`h-5 w-5 ${tab === 'SEARCH' ? 'stroke-[2.5]' : ''}`} />
            <span>Search</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('REELS')}
            className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition ${
              tab === 'REELS'
                ? 'text-white'
                : 'text-slate-400 hover:text-slate-700'
            }`}
          >
            <Film className={`h-5 w-5 ${tab === 'REELS' ? 'stroke-[2.5]' : ''}`} />
            <span>Reels</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('MESSAGES')}
            className={`relative flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition ${
              tab === 'MESSAGES'
                ? 'text-slate-900'
                : tab === 'REELS'
                  ? 'text-zinc-400 hover:text-white'
                  : 'text-slate-400 hover:text-slate-700'
            }`}
          >
            <div className="relative">
              <MessageCircle className={`h-5 w-5 ${tab === 'MESSAGES' ? 'stroke-[2.5]' : ''}`} />
              {totalUnread > 0 && (
                <span className="absolute -right-2 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-600 px-1 text-[9px] font-bold text-white">
                  {totalUnread}
                </span>
              )}
            </div>
            <span>Messages</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('PROFILE')}
            className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition ${
              tab === 'PROFILE'
                ? 'text-slate-900'
                : tab === 'REELS'
                  ? 'text-zinc-400 hover:text-white'
                  : 'text-slate-400 hover:text-slate-700'
            }`}
          >
            <UserIcon className={`h-5 w-5 ${tab === 'PROFILE' ? 'stroke-[2.5]' : ''}`} />
            <span>Profile</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
