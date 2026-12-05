import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { MessageSquare } from 'lucide-react';
import { commentService } from '../../services/commentService';
import { timeAgo, getErrorMessage } from '../../lib/utils';
import { Avatar } from '../ui/Avatar';
import { Button } from '../ui/Button';
import { Textarea } from '../ui/Textarea';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { EmptyState } from '../ui/EmptyState';

interface UserResponse {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
}

interface CommentResponse {
  id: number;
  content: string;
  taskId: number;
  userId: number;
  createdAt: string;
}

interface CommentSectionProps {
  taskId: number;
  users: UserResponse[];
}

export default function CommentSection({ taskId, users }: CommentSectionProps) {
  const [comments, setComments] = useState<CommentResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchComments = async () => {
    try {
      setLoading(true);
      const data = await commentService.getComments(taskId);
      setComments(data);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [taskId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    try {
      setSubmitting(true);
      await commentService.addComment(taskId, { content: content.trim() });
      setContent('');
      toast.success('Comment added');
      await fetchComments();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const getUserName = (userId: number) => {
    const user = users.find(u => u.id === userId);
    return user ? `${user.firstName} ${user.lastName}` : 'Unknown User';
  };

  if (loading) {
    return (
      <div className="flex h-32 items-center justify-center">
        <LoadingSpinner className="h-6 w-6" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        {comments.length === 0 ? (
          <EmptyState
            icon={MessageSquare}
            title="No comments yet"
            description="Be the first to share your thoughts on this task."
          />
        ) : (
          comments.map((comment) => (
            <div key={comment.id} className="flex gap-3 rounded-lg border bg-gray-50 p-4">
              <Avatar name={getUserName(comment.userId)} size="sm" />
              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-900">{getUserName(comment.userId)}</span>
                  <span className="text-xs text-gray-500">{timeAgo(comment.createdAt)}</span>
                </div>
                <p className="whitespace-pre-wrap text-sm text-gray-700">{comment.content}</p>
              </div>
            </div>
          ))
        )}
      </div>

      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3">
        <Textarea
          placeholder="Add a comment..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          maxLength={2000}
          required
          rows={3}
          className="w-full resize-y"
        />
        <div className="flex justify-end">
          <Button type="submit" disabled={submitting || !content.trim()}>
            {submitting && <LoadingSpinner className="mr-2 h-4 w-4" />}
            Comment
          </Button>
        </div>
      </form>
    </div>
  );
}
