import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function GET() {
    const userId = (await cookies()).get('userId')?.value;
    return NextResponse.json({ loggedIn: !!userId });
}