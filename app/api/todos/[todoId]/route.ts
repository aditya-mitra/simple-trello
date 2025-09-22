import { NextRequest, NextResponse } from 'next/server';
import { todoService } from '@/lib/services/todoService';
import { TodoUpdate } from '@/lib/types/todo';

export async function PUT(
  request: NextRequest,
  { params }: { params: { todoId: string } }
): Promise<NextResponse> {
  try {
    const { todoId } = params;
    const body: TodoUpdate = await request.json();

    // Validate request data
    if (!body || Object.keys(body).length === 0) {
      return NextResponse.json(
        { error: 'Invalid request data' },
        { status: 400 }
      );
    }

    // Validate individual fields if they exist
    if (body.name !== undefined && (!body.name || body.name.trim() === '')) {
      return NextResponse.json(
        { error: 'Invalid request data: name cannot be empty' },
        { status: 400 }
      );
    }

    const updatedTodo = await todoService.updateTodo(todoId, body);

    return NextResponse.json(updatedTodo);

  } catch (error) {
    console.error('Failed to update todo:', error);

    if (error instanceof Error) {
      if (error.message.includes('Card not found')) {
        return NextResponse.json(
          { error: 'Todo not found' },
          { status: 404 }
        );
      }

      if (error.message.includes('Invalid request data')) {
        return NextResponse.json(
          { error: 'Invalid request data' },
          { status: 400 }
        );
      }

      if (error.message.includes('Invalid API key')) {
        return NextResponse.json(
          { error: 'Invalid Trello API credentials' },
          { status: 401 }
        );
      }

      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to update todo' },
      { status: 500 }
    );
  }
}