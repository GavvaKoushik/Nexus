import React from 'react';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { toast } from 'react-hot-toast';
import { Calendar } from 'lucide-react';
import { TaskResponse, TaskStatus } from '../../types';
import { updateTaskStatus } from '../../services/taskService';
import { BOARD_COLUMNS, getErrorMessage, formatDate } from '../../lib/utils';
import PriorityBadge from '../ui/PriorityBadge';

interface TaskBoardProps {
  tasks: TaskResponse[];
  projectId: number;
  onTaskUpdate: () => void;
  onTaskClick: (task: TaskResponse) => void;
}

const COLUMN_COLORS: Record<TaskStatus, string> = {
  TODO: 'border-slate-300',
  IN_PROGRESS: 'border-blue-400',
  IN_REVIEW: 'border-amber-400',
  DONE: 'border-emerald-400',
};

export default function TaskBoard({ tasks, projectId, onTaskUpdate, onTaskClick }: TaskBoardProps) {
  const onDragEnd = async (result: DropResult) => {
    const { destination, source, draggableId } = result;

    if (!destination) {
      return;
    }

    if (destination.droppableId === source.droppableId && destination.index === source.index) {
      return;
    }

    const taskId = parseInt(draggableId, 10);
    const newStatus = destination.droppableId as TaskStatus;

    if (source.droppableId !== destination.droppableId) {
      try {
        await updateTaskStatus(projectId, taskId, { status: newStatus });
        toast.success('Task status updated');
        onTaskUpdate();
      } catch (error) {
        toast.error(getErrorMessage(error));
      }
    }
  };

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="flex gap-6 h-full items-start overflow-x-auto pb-4">
        {BOARD_COLUMNS.map((column) => {
          const columnTasks = tasks.filter((t) => t.status === column.value);
          
          return (
            <div key={column.value} className="flex-1 min-w-[280px] max-w-[350px] flex flex-col bg-slate-50 rounded-lg p-3">
              <div className={`mb-4 flex items-center justify-between pb-2 border-t-4 pt-2 rounded-t ${COLUMN_COLORS[column.value as TaskStatus]}`}>
                <h3 className="font-semibold text-slate-700 text-sm">{column.label}</h3>
                <span className="bg-slate-200 text-slate-600 text-xs py-0.5 px-2 rounded-full font-medium">
                  {columnTasks.length}
                </span>
              </div>
              
              <Droppable droppableId={column.value}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={`flex-1 min-h-[200px] transition-colors rounded ${
                      snapshot.isDraggingOver ? 'bg-slate-100' : ''
                    }`}
                  >
                    {columnTasks.map((task, index) => (
                      <Draggable key={task.id} draggableId={task.id.toString()} index={index}>
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            onClick={() => onTaskClick(task)}
                            className={`bg-white rounded-lg shadow-sm border border-slate-200 p-3 mb-2 cursor-pointer transition-all ${
                              snapshot.isDragging ? 'shadow-lg ring-2 ring-indigo-500/20' : 'hover:shadow-md'
                            }`}
                          >
                            <h4 className="text-sm font-medium text-slate-900 mb-2">{task.title}</h4>
                            
                            <div className="flex items-center justify-between mt-3">
                              <PriorityBadge priority={task.priority} />
                              
                              <div className="flex items-center gap-2">
                                {task.dueDate && (
                                  <div className="flex items-center text-slate-500 text-xs" title={`Due: ${formatDate(task.dueDate)}`}>
                                    <Calendar size={12} className="mr-1" />
                                  </div>
                                )}
                                {task.assigneeId && (
                                  <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs font-medium" title={`Assignee ID: ${task.assigneeId}`}>
                                    ?
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          );
        })}
      </div>
    </DragDropContext>
  );
}
