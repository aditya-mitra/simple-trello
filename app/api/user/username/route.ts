import { NextRequest, NextResponse } from 'next/server';
import { userService } from '@/lib/services/userService';

export async function GET(): Promise<NextResponse> {
  try {
    const username = userService.getStoredUsername();
    return NextResponse.json({ username });
  } catch (error) {
    console.error('Failed to get username:', error);
    return NextResponse.json(
      { error: 'Failed to access username storage' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json();
    const { username } = body;

    if (!username || typeof username !== 'string') {
      return NextResponse.json(
        { error: 'Username is required' },
        { status: 400 }
      );
    }

    userService.setStoredUsername(username);

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Failed to store username:', error);

    if (error instanceof Error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to store username' },
      { status: 500 }
    );
  }
}