"use client";

import * as React from "react";
import { TodoItem } from "./TodoItem";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { Todo } from "@/lib/types/todo";
import { cn } from "@/lib/utils";

interface TodoListProps {
  todos: Todo[];
  isLoading?: boolean;
  error?: string | null;
  onTodoUpdate: (todoId: string, updatedTodo: Todo) => void;
  onRetry?: () => void;
  className?: string;
}

export function TodoList({
  todos,
  isLoading = false,
  error = null,
  onTodoUpdate,
  onRetry,
  className
}: TodoListProps): JSX.Element {
  const [localError, setLocalError] = React.useState<string | null>(null);

  const handleTodoError = (error: string): void => {
    setLocalError(error);
    setTimeout(() => setLocalError(null), 5000);
  };

  if (isLoading) {
    return (
      <div className={cn("flex justify-center py-12", className)}>
        <LoadingSpinner size="lg" text="Loading todos..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className={className}>
        <ErrorMessage
          message={error}
          onRetry={onRetry}
          retryText="Retry"
        />
      </div>
    );
  }

  if (todos.length === 0) {
    return (
      <div className={cn("text-center py-12", className)}>
        <div className="text-muted-foreground mb-4">
          <svg
            className="w-12 h-12 mx-auto mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1}
              d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
            />
          </svg>
        </div>
        <h2 className="text-xl font-medium mb-2">No todos found</h2>
        <p className="text-muted-foreground">
          It looks like you don&apos;t have any active todos in your Trello board.
        </p>
      </div>
    );
  }

  return (
    <div className={className}>
      {localError && (
        <div className="mb-4">
          <ErrorMessage
            message={localError}
            className="bg-destructive/10 border border-destructive/20 rounded-md p-3"
          />
        </div>
      )}

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">
            Your Todos ({todos.length})
          </h2>
        </div>

        <div className="grid gap-4">
          {todos.map((todo) => (
            <TodoItem
              key={todo.id}
              todo={todo}
              onUpdate={onTodoUpdate}
              onError={handleTodoError}
            />
          ))}
        </div>
      </div>
    </div>
  );
}