"use client";

import * as React from "react";
import { UsernameForm } from "@/components/UsernameForm";
import { TodoList } from "@/components/TodoList";
import { Button } from "@/components/ui/button";
import { Todo } from "@/lib/types/todo";
import { userService } from "@/lib/services/userService";

interface AppState {
  username: string | null;
  todos: Todo[];
  isLoading: boolean;
  error: string | null;
}

export default function HomePage(): JSX.Element {
  const [state, setState] = React.useState<AppState>({
    username: null,
    todos: [],
    isLoading: false,
    error: null
  });

  const [isInitialized, setIsInitialized] = React.useState(false);

  // Initialize app - check for stored username
  React.useEffect(() => {
    const storedUsername = userService.getStoredUsername();
    if (storedUsername) {
      setState(prev => ({ ...prev, username: storedUsername }));
      loadTodos();
    }
    setIsInitialized(true);
  }, []);

  const loadTodos = async (): Promise<void> => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const response = await fetch('/api/todos');

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('User not found. Please check your username.');
        }
        if (response.status === 401) {
          throw new Error('Invalid Trello credentials. Please contact support.');
        }
        if (response.status === 400) {
          throw new Error('No username stored. Please enter your username.');
        }
        throw new Error('Failed to load todos. Please try again.');
      }

      const data = await response.json();
      setState(prev => ({
        ...prev,
        todos: data.todos,
        isLoading: false,
        error: null
      }));

    } catch (error) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: error instanceof Error ? error.message : 'An unknown error occurred'
      }));
    }
  };

  const handleUsernameSubmit = async (username: string): Promise<void> => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      // Store username via API
      const response = await fetch('/api/user/username', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username }),
      });

      if (!response.ok) {
        throw new Error('Failed to store username');
      }

      // Update local state
      setState(prev => ({ ...prev, username }));

      // Load todos
      await loadTodos();

    } catch (error) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to save username'
      }));
    }
  };

  const handleTodoUpdate = (todoId: string, updatedTodo: Todo): void => {
    setState(prev => ({
      ...prev,
      todos: prev.todos.map(todo =>
        todo.id === todoId ? updatedTodo : todo
      ).filter(todo => !todo.closed) // Remove archived todos from view
    }));
  };

  const handleChangeUsername = (): void => {
    userService.clearStoredUsername();
    setState({
      username: null,
      todos: [],
      isLoading: false,
      error: null
    });
  };

  const handleRetry = (): void => {
    if (state.username) {
      loadTodos();
    }
  };

  if (!isInitialized) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!state.username) {
    return (
      <UsernameForm
        onSubmit={handleUsernameSubmit}
        isLoading={state.isLoading}
        error={state.error}
        className="mt-12"
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Welcome, {state.username}</h1>
          <p className="text-muted-foreground">Here are your Trello todos</p>
        </div>
        <Button
          onClick={handleChangeUsername}
          variant="outline"
          size="sm"
          className="min-h-[44px]"
        >
          Change Username
        </Button>
      </div>

      <TodoList
        todos={state.todos}
        isLoading={state.isLoading}
        error={state.error}
        onTodoUpdate={handleTodoUpdate}
        onRetry={handleRetry}
      />
    </div>
  );
}