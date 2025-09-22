"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { Todo, TodoUpdate } from "@/lib/types/todo";
import { todoService } from "@/lib/services/todoService";
import { cn } from "@/lib/utils";

interface TodoItemProps {
  todo: Todo;
  onUpdate: (todoId: string, updatedTodo: Todo) => void;
  onError: (error: string) => void;
  className?: string;
}

export function TodoItem({
  todo,
  onUpdate,
  onError,
  className
}: TodoItemProps): JSX.Element {
  const [isEditing, setIsEditing] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [editName, setEditName] = React.useState(todo.name);
  const [editDesc, setEditDesc] = React.useState(todo.desc || "");

  const isOverdue = todoService.isOverdue(todo);
  const progress = todoService.getChecklistProgress(todo);

  const handleToggleComplete = async (): Promise<void> => {
    setIsLoading(true);
    try {
      const updatedTodo = await todoService.updateTodo(todo.id, {
        closed: !todo.closed
      });
      onUpdate(todo.id, updatedTodo);
    } catch (error) {
      onError(`Failed to update todo: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleDueComplete = async (): Promise<void> => {
    if (!todo.due) return;

    setIsLoading(true);
    try {
      const updatedTodo = await todoService.updateTodo(todo.id, {
        dueComplete: !todo.dueComplete
      });
      onUpdate(todo.id, updatedTodo);
    } catch (error) {
      onError(`Failed to update due date: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveEdit = async (): Promise<void> => {
    const updateData: TodoUpdate = {};

    if (editName.trim() !== todo.name) {
      updateData.name = editName.trim();
    }

    if (editDesc !== (todo.desc || "")) {
      updateData.desc = editDesc || null;
    }

    if (Object.keys(updateData).length === 0) {
      setIsEditing(false);
      return;
    }

    setIsLoading(true);
    try {
      const updatedTodo = await todoService.updateTodo(todo.id, updateData);
      onUpdate(todo.id, updatedTodo);
      setIsEditing(false);
    } catch (error) {
      onError(`Failed to save changes: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelEdit = (): void => {
    setEditName(todo.name);
    setEditDesc(todo.desc || "");
    setIsEditing(false);
  };

  const handleChecklistToggle = async (checklistId: string, itemId: string, currentState: 'incomplete' | 'complete'): Promise<void> => {
    try {
      await todoService.toggleChecklistItem(todo.id, checklistId, itemId, currentState);
      // Refresh the todo to get updated checklist state
      // In a real implementation, you might update the local state more efficiently
      window.location.reload();
    } catch (error) {
      onError(`Failed to update checklist item: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  return (
    <div
      data-testid="todo-item"
      className={cn(
        "border rounded-lg p-4 space-y-3 bg-card",
        isOverdue && "border-destructive bg-destructive/5",
        todo.closed && "opacity-60",
        className
      )}
      role="article"
      aria-label={`Todo: ${todo.name}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 space-y-2">
          {isEditing ? (
            <div className="space-y-2">
              <Input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                disabled={isLoading}
                placeholder="Todo name"
                className="min-h-[44px]"
              />
              <textarea
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
                disabled={isLoading}
                placeholder="Description (optional)"
                className="w-full min-h-[88px] px-3 py-2 text-sm border border-input rounded-md bg-background resize-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
          ) : (
            <div>
              <h3 className="font-medium">{todo.name}</h3>
              {todo.desc && (
                <p className="text-sm text-muted-foreground mt-1">{todo.desc}</p>
              )}
            </div>
          )}

          {/* Labels */}
          {todo.labels.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {todo.labels.map((label) => (
                <span
                  key={label.id}
                  className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-${label.color}-100 text-${label.color}-800`}
                >
                  {label.name}
                </span>
              ))}
            </div>
          )}

          {/* Due Date */}
          {todo.due && (
            <div className="flex items-center gap-2">
              <span className={cn(
                "text-sm",
                isOverdue ? "text-destructive" : "text-muted-foreground",
                todo.dueComplete && "line-through"
              )}>
                Due: {todoService.formatDueDate(todo.due)}
              </span>
              {todo.dueComplete && (
                <span className="text-xs text-green-600">Due date completed</span>
              )}
            </div>
          )}

          {/* Checklist Progress */}
          {progress.total > 0 && (
            <div className="text-sm text-muted-foreground">
              {progress.completed}/{progress.total} completed
            </div>
          )}

          {/* Checklists */}
          {todo.checklists.map((checklist) => (
            <div key={checklist.id} className="space-y-1">
              <h4 className="text-sm font-medium">{checklist.name}</h4>
              {checklist.checkItems.map((item) => (
                <div
                  key={item.id}
                  data-testid="checklist-item"
                  className="flex items-center gap-2"
                >
                  <input
                    type="checkbox"
                    checked={item.state === 'complete'}
                    onChange={() => handleChecklistToggle(checklist.id, item.id, item.state)}
                    className="rounded min-w-[20px] min-h-[20px]"
                  />
                  <span className={cn(
                    "text-sm",
                    item.state === 'complete' && "line-through text-muted-foreground"
                  )}>
                    {item.name}
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-2">
          {isLoading && <LoadingSpinner size="sm" />}

          {isEditing ? (
            <div className="flex flex-col gap-2">
              <Button
                onClick={handleSaveEdit}
                disabled={isLoading}
                size="sm"
                className="min-h-[44px]"
              >
                Save
              </Button>
              <Button
                onClick={handleCancelEdit}
                disabled={isLoading}
                variant="outline"
                size="sm"
                className="min-h-[44px]"
              >
                Cancel
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <Button
                onClick={handleToggleComplete}
                disabled={isLoading}
                variant="outline"
                size="sm"
                className="min-h-[44px]"
                aria-label={todo.closed ? "Mark todo as incomplete" : "Mark todo as complete"}
              >
                {todo.closed ? "Mark as Incomplete" : "Mark as Complete"}
              </Button>

              <Button
                onClick={() => setIsEditing(true)}
                disabled={isLoading}
                variant="ghost"
                size="sm"
                className="min-h-[44px]"
              >
                Edit
              </Button>

              {todo.due && !todo.dueComplete && (
                <Button
                  onClick={handleToggleDueComplete}
                  disabled={isLoading}
                  variant="ghost"
                  size="sm"
                  className="min-h-[44px]"
                >
                  Mark Due Date Complete
                </Button>
              )}

              <Button
                onClick={async () => {
                  await handleToggleComplete();
                }}
                disabled={isLoading}
                variant="ghost"
                size="sm"
                className="min-h-[44px] text-destructive"
              >
                Archive
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}