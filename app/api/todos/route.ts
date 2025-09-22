import { NextResponse } from 'next/server';
import { todoService } from '@/lib/services/todoService';
import { userService } from '@/lib/services/userService';

export async function GET(): Promise<NextResponse> {
  try {
    const username = userService.getStoredUsername();

    if (!username) {
      return NextResponse.json(
        { error: 'No username stored' },
        { status: 400 }
      );
    }

    const result = await todoService.getTodosForUser();

    return NextResponse.json(result);

  } catch (error) {
    console.error('Failed to fetch todos:', error);

    if (error instanceof Error) {
      if (error.message.includes('User not found')) {
        return NextResponse.json(
          { error: 'User not found' },
          { status: 404 }
        );
      }

      if (error.message.includes('Invalid API key')) {
        return NextResponse.json(
          { error: 'Invalid Trello API credentials' },
          { status: 401 }
        );
      }

      if (error.message.includes('Rate limit')) {
        return NextResponse.json(
          { error: 'Rate limit exceeded' },
          { status: 429 }
        );
      }

      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to fetch todos' },
      { status: 500 }
    );
  }
}