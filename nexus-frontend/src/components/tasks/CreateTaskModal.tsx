import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { createTask } from '../../services/taskService';
import { getAllUsers } from '../../services/authService';
import { TaskPriority, CreateTaskRequest } from '../../types';
import { getErrorMessage } from '../../lib/utils';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Textarea from '../ui/Textarea';
import Select from '../ui/Select';

interface CreateTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectId: number;
  onCreated: () => void;
}

interface UserResponse {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
}

export default function CreateTaskModal({ isOpen, onClose, projectId, onCreated }: CreateTaskModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [users, setUsers] = useState<UserResponse[]>([]);
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('MEDIUM');
  const [assigneeId, setAssigneeId] = useState<string>('');
  const [dueDate, setDueDate] = useState('');

  useEffect(() => {
    if (isOpen) {
      const fetchUsers = async () => {
        try {
          const fetchedUsers = await getAllUsers();
          setUsers(fetchedUsers);
        } catch (error) {
          toast.error('Failed to load users');
        }
      };
      fetchUsers();
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error('Title is required');
      return;
    }

    setIsSubmitting(true);
    try {
      const taskData: CreateTaskRequest = {
        title: title.trim(),
        priority,
      };
      
      if (description.trim()) {
        taskData.description = description.trim();
      }
      if (assigneeId) {
        taskData.assigneeId = parseInt(assigneeId, 10);
      }
      if (dueDate) {
        taskData.dueDate = new Date(dueDate).toISOString();
      }

      await createTask(projectId, taskData);
      toast.success('Task created successfully');
      
      // Reset form
      setTitle('');
      setDescription('');
      setPriority('MEDIUM');
      setAssigneeId('');
      setDueDate('');
      
      onCreated();
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const priorityOptions = [
    { value: 'LOW', label: 'Low' },
    { value: 'MEDIUM', label: 'Medium' },
    { value: 'HIGH', label: 'High' },
    { value: 'CRITICAL', label: 'Critical' },
  ];

  const userOptions = users.map((user) => ({
    value: user.id.toString(),
    label: `${user.firstName} ${user.lastName}`,
  }));
  
  userOptions.unshift({ value: '', label: 'Unassigned' });

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create Task">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={200}
          required
          placeholder="Enter task title"
        />
        
        <Textarea
          label="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={5000}
          placeholder="Enter task description (optional)"
          rows={4}
        />
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select
            label="Priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value as TaskPriority)}
            options={priorityOptions}
            required
          />
          
          <Select
            label="Assignee"
            value={assigneeId}
            onChange={(e) => setAssigneeId(e.target.value)}
            options={userOptions}
          />
        </div>
        
        <Input
          label="Due Date"
          type="datetime-local"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
        />
        
        <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 mt-6">
          <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting} isLoading={isSubmitting}>
            Create Task
          </Button>
        </div>
      </form>
    </Modal>
  );
}
