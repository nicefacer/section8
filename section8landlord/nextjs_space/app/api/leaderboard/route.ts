import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import { prisma } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const searchParams = req.nextUrl.searchParams;
    const category = searchParams.get('category') || 'progress';

    // Get all users with their progress and quiz scores
    const users = await prisma.user.findMany({
      where: { role: 'STUDENT' },
      include: {
        progress: {
          where: { completed: true },
        },
        quizAttempts: {
          where: { passed: true },
        },
        discussions: true,
      },
    });

    // Calculate scores based on category
    const leaderboard = users.map((user) => {
      let score = 0;
      let metric = '';

      switch (category) {
        case 'progress':
          score = user.progress.length;
          metric = `${score} lessons completed`;
          break;
        case 'quizzes':
          const avgScore = user.quizAttempts.reduce((acc, attempt) => acc + attempt.score, 0) / Math.max(user.quizAttempts.length, 1);
          score = Math.round(avgScore);
          metric = `${score}% avg score`;
          break;
        case 'engagement':
          score = user.discussions.length;
          metric = `${score} discussions`;
          break;
        default:
          score = user.progress.length;
          metric = `${score} lessons`;
      }

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        score,
        metric,
      };
    });

    // Sort by score descending
    leaderboard.sort((a, b) => b.score - a.score);

    // Add ranks
    const rankedLeaderboard = leaderboard.map((entry, index) => ({
      ...entry,
      rank: index + 1,
    }));

    return NextResponse.json({ leaderboard: rankedLeaderboard });
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    return NextResponse.json({ error: 'Failed to fetch leaderboard' }, { status: 500 });
  }
}
