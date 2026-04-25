import { useState, useEffect } from "react";
import axios from "axios";
import { useParams, Link } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { Heart, ThumbsDown, Share2, Flag, ArrowLeft, Send, Trash2 } from "lucide-react";
import { API_BASE } from "../apiConfig";
import ReportModal from "../Components/ReportModal";

export default function PostDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);
  const [reportConfig, setReportConfig] = useState({ isOpen: false, type: "", id: "" });
  const [isSubmittingReport, setIsSubmittingReport] = useState(false);

  // ✅ NEW STATE
  const [showShare, setShowShare] = useState(false);

  const isOwner = user?._id === post?.owner;
  const BASE = API_BASE;
  const auth = { headers: { Authorization: `Bearer ${localStorage.getItem("accessToken")}` } };

  const fetchPost = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(`${BASE}/posts/get-post/${id}`);
      setPost(data.message || data.data);
    } catch (e) {
      console.error(e);
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPost(); }, [id]);

  const vote = async (up) => {
    if (!user) { alert("Please sign in to vote"); return; }
    try {
      await axios.post(`${BASE}/vote/toggle-post-vote/${id}?vote=${up}`, {}, auth);
      fetchPost();
    } catch (e) { console.error(e); }
  };

  const submitComment = async () => {
    if (!user) { alert("Please sign in to comment"); return; }
    if (!commentText.trim()) return;
    setSubmittingComment(true);
    try {
      await axios.post(`${BASE}/comment/post/${id}`, { content: commentText }, auth);
      setCommentText("");
      fetchPost();
    } catch (e) { console.error(e); }
    finally { setSubmittingComment(false); }
  };

  const deleteComment = async (commentId) => {
    try {
      await axios.delete(`${BASE}/comment/delete-comment/${commentId}`, auth);
      fetchPost();
    } catch (e) { console.error(e); }
  };

  // ✅ FIXED SHARE FUNCTION
  const handleShare = async () => {
    const url = window.location.href;

    if (navigator.share) {
      try {
        await navigator.share({
          title: post?.title,
          text: "Check out this post on MissionSakhi",
          url,
        });
        return;
      } catch (err) {
        console.error(err);
      }
    }

    setShowShare(true);
  };

  const openReport = (type, targetId) => {
    if (!user) { alert("Please sign in to report"); return; }
    setReportConfig({ isOpen: true, type, id: targetId });
  };

  const handleReportSubmit = async (selectedType, content) => {
    setIsSubmittingReport(true);
    try {
      await axios.post(`${BASE}/report/${reportConfig.type}/${reportConfig.id}`, { type: selectedType, content }, auth);
      alert("Report submitted successfully");
      setReportConfig({ isOpen: false, type: "", id: "" });
    } catch (e) { console.error(e); alert("Failed to report"); }
    finally { setIsSubmittingReport(false); }
  };

  if (loading) return (
    <div className="page flex items-center justify-center min-h-screen"
      style={{ background: "linear-gradient(160deg,#fdf0f5 0%,#f7f0ff 50%,#fdf0f5 100%)" }}>
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 rounded-full border-4 border-violet-200 border-t-violet-500 animate-spin" />
        <p className="text-sm text-[var(--c-muted)]">Loading post…</p>
      </div>
    </div>
  );

  if (notFound || !post) return (
    <div className="page flex items-center justify-center min-h-screen"
      style={{ background: "linear-gradient(160deg,#fdf0f5 0%,#f7f0ff 50%,#fdf0f5 100%)" }}>
      <div className="text-center">
        <p className="text-6xl mb-4">🌸</p>
        <h2 className="text-2xl font-semibold text-[var(--c-ink)] mb-2">Post not found</h2>
        <p className="text-sm text-[var(--c-muted)] mb-6">This post may have been removed or doesn't exist.</p>
        <Link to="/forum" className="btn-primary px-8 py-3">← Back to Forum</Link>
      </div>
    </div>
  );

  return (
    <div className="page min-h-screen" style={{ background: "linear-gradient(160deg,#fdf0f5 0%,#f7f0ff 50%,#fdf0f5 100%)" }}>
      <div className="relative z-10 max-w-2xl mx-auto px-4 py-12">

        <Link to="/forum" className="inline-flex items-center gap-2 text-sm mb-8">
          <ArrowLeft size={16} /> Back to Forum
        </Link>

        <div className="glass p-8 mb-6 rounded-3xl">
          <h1 className="text-2xl font-semibold mb-4">{post.title}</h1>

          <p className="text-sm mb-6">{post.content}</p>

          <div className="flex gap-2">
            <button onClick={() => vote(true)}><Heart size={16} /> {post.upvotes || 0}</button>
            <button onClick={() => vote(false)}><ThumbsDown size={16} /> {post.downvotes || 0}</button>

            {/* ✅ FIXED SHARE BUTTON */}
            <button onClick={handleShare}>
              <Share2 size={16} />
            </button>
          </div>
        </div>

        {/* ✅ SHARE MODAL */}
        {showShare && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white p-6 rounded-lg w-80 text-center">
              <h3 className="text-lg font-semibold mb-4">Share</h3>

              <div className="flex flex-col gap-3">
                <a href={`https://wa.me/?text=${window.location.href}`} target="_blank" className="bg-green-500 text-white p-2 rounded">
                  WhatsApp
                </a>

                <a href={`https://www.facebook.com/sharer/sharer.php?u=${window.location.href}`} target="_blank" className="bg-blue-600 text-white p-2 rounded">
                  Facebook
                </a>

                <a href={`https://twitter.com/intent/tweet?url=${window.location.href}`} target="_blank" className="bg-black text-white p-2 rounded">
                  X (Twitter)
                </a>

                <button onClick={() => navigator.clipboard.writeText(window.location.href)} className="bg-gray-200 p-2 rounded">
                  Copy Link
                </button>
              </div>

              <button onClick={() => setShowShare(false)} className="mt-4 text-red-500">
                Close
              </button>
            </div>
          </div>
        )}

      </div>

      <ReportModal
        isOpen={reportConfig.isOpen}
        onClose={() => setReportConfig({ isOpen: false, type: "", id: "" })}
        onSubmit={handleReportSubmit}
        isSubmitting={isSubmittingReport}
      />
    </div>
  );
}