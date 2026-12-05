import React, { useState, useEffect, useRef } from 'react';
import { toast } from 'react-hot-toast';
import { Paperclip, Download, UploadCloud } from 'lucide-react';
import { attachmentService } from '../../services/attachmentService';
import { timeAgo, formatFileSize, getErrorMessage } from '../../lib/utils';
import { Button } from '../ui/Button';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { EmptyState } from '../ui/EmptyState';

interface UserResponse {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
}

interface AttachmentResponse {
  id: number;
  fileName: string;
  fileType: string;
  fileSize: number;
  taskId: number;
  uploadedBy: number;
  uploadedAt: string;
}

interface AttachmentSectionProps {
  taskId: number;
  users: UserResponse[];
}

export default function AttachmentSection({ taskId, users }: AttachmentSectionProps) {
  const [attachments, setAttachments] = useState<AttachmentResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchAttachments = async () => {
    try {
      setLoading(true);
      const data = await attachmentService.getAttachments(taskId);
      setAttachments(data);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttachments();
  }, [taskId]);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      await attachmentService.uploadAttachment(taskId, file);
      toast.success('Attachment uploaded');
      await fetchAttachments();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDownload = async (attachment: AttachmentResponse) => {
    try {
      const blob = await attachmentService.downloadAttachment(taskId, attachment.id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = attachment.fileName;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      toast.error(getErrorMessage(error));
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
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-gray-900">Attachments ({attachments.length})</h3>
        <input
          type="file"
          className="hidden"
          ref={fileInputRef}
          onChange={handleFileSelect}
          disabled={uploading}
        />
        <Button
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          variant="outline"
          size="sm"
        >
          {uploading ? (
            <LoadingSpinner className="mr-2 h-4 w-4" />
          ) : (
            <UploadCloud className="mr-2 h-4 w-4" />
          )}
          Upload File
        </Button>
      </div>

      <div className="flex flex-col gap-3">
        {attachments.length === 0 ? (
          <EmptyState
            icon={Paperclip}
            title="No attachments yet"
            description="Upload files relevant to this task."
          />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {attachments.map((attachment) => (
              <div
                key={attachment.id}
                className="flex items-center justify-between rounded-lg border bg-white p-3 shadow-sm"
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-500">
                    <Paperclip className="h-5 w-5" />
                  </div>
                  <div className="flex flex-col overflow-hidden">
                    <span className="truncate text-sm font-medium text-gray-900" title={attachment.fileName}>
                      {attachment.fileName}
                    </span>
                    <span className="text-xs text-gray-500">
                      {formatFileSize(attachment.fileSize)} • {getUserName(attachment.uploadedBy)} • {timeAgo(attachment.uploadedAt)}
                    </span>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="shrink-0 text-gray-500 hover:text-gray-900"
                  onClick={() => handleDownload(attachment)}
                >
                  <Download className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
