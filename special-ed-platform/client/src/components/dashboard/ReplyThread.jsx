export default function ReplyThread({ feedbackId, replyCount }) {
  if (!replyCount) return null;
  return (
    <div className="p-3 text-xs text-center border-t border-white/5 text-gray-400">
      💬 {replyCount} reply(ies) in thread.
    </div>
  );
}
