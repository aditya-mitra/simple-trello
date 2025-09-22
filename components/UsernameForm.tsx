"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { validateUsername } from "@/lib/types/user";

interface UsernameFormProps {
  onSubmit: (username: string) => Promise<void>;
  isLoading?: boolean;
  error?: string | null;
  className?: string;
}

export function UsernameForm({
  onSubmit,
  isLoading = false,
  error = null,
  className
}: UsernameFormProps): JSX.Element {
  const [username, setUsername] = React.useState("");
  const [validationError, setValidationError] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();

    const validation = validateUsername(username);
    if (validation) {
      setValidationError(validation.message);
      return;
    }

    setValidationError(null);
    await onSubmit(username.trim());
  };

  const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    setUsername(e.target.value);
    if (validationError) {
      setValidationError(null);
    }
  };

  return (
    <div className={`w-full max-w-md mx-auto ${className || ""}`}>
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold mb-2">Trello Todo Viewer</h1>
        <p className="text-muted-foreground">
          Enter your Trello username to view your todos
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Input
            type="text"
            placeholder="Trello username"
            value={username}
            onChange={handleUsernameChange}
            disabled={isLoading}
            required
            className="min-h-[44px]"
            aria-describedby={validationError ? "username-error" : undefined}
          />
          {validationError && (
            <p id="username-error" className="text-sm text-destructive mt-1">
              {validationError}
            </p>
          )}
        </div>

        <Button
          type="submit"
          className="w-full min-h-[44px]"
          disabled={isLoading || !username.trim()}
        >
          {isLoading ? (
            <LoadingSpinner size="sm" text="Loading..." />
          ) : (
            "Get My Todos"
          )}
        </Button>

        {error && (
          <div role="alert" className="text-sm text-destructive text-center mt-2">
            {error}
          </div>
        )}
      </form>
    </div>
  );
}