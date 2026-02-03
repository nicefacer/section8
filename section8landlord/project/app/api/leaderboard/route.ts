import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import { supabaseAdmin } from '@/lib/supabase-db';
import { mockStudents } from '@/lib/seed-data';

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const searchParams = req.nextUrl.searchParams;
    const category = searchParams.get('category') || 'progress';

    // Get all student users
    const { data: users, error: usersError } = await supabaseAdmin
      .from('User')
      .select('id, name, email')
      .eq('role', 'STUDENT');

    if (usersError) {
      throw usersError;
    }

    const userIds = (users || []).map((u: any) => u.id);

    // Get progress data for all users
    const { data: progressData } = await supabaseAdmin
      .from('Progress')
      .select('userId')
      .in('userId', userIds)
      .eq('completed', true);

    // Get quiz attempts for all users
    const { data: quizData } = await supabaseAdmin
      .from('QuizAttempt')
      .select('userId, score')
      .in('userId', userIds)
      .eq('passed', true);

    // Get discussions for all users
    const { data: discussionData } = await supabaseAdmin
      .from('Discussion')
      .select('userId')
      .in('userId', userIds);

    // Group data by user
    const progressByUser: Record<string, number> = {};
    const quizzesByUser: Record<string, number[]> = {};
    const discussionsByUser: Record<string, number> = {};

    (progressData || []).forEach((p: any) => {
      progressByUser[p.userId] = (progressByUser[p.userId] || 0) + 1;
    });

    (quizData || []).forEach((q: any) => {
      if (!quizzesByUser[q.userId]) {
        quizzesByUser[q.userId] = [];
      }
      quizzesByUser[q.userId].push(q.score);
    });

    (discussionData || []).forEach((d: any) => {
      discussionsByUser[d.userId] = (discussionsByUser[d.userId] || 0) + 1;
    });

    // Calculate scores based on category
    const leaderboard = (users || []).map((user: any) => {
      let score = 0;
      let metric = '';

      switch (category) {
        case 'progress':
          score = progressByUser[user.id] || 0;
          metric = `${score} lessons completed`;
          break;
        case 'quizzes':
          const quizScores = quizzesByUser[user.id] || [];
          const avgScore = quizScores.length > 0 
            ? quizScores.reduce((acc, s) => acc + s, 0) / quizScores.length 
            : 0;
          score = Math.round(avgScore);
          metric = `${score}% avg score`;
          break;
        case 'engagement':
          score = discussionsByUser[user.id] || 0;
          metric = `${score} discussions`;
          break;
        default:
          score = progressByUser[user.id] || 0;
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
    leaderboard.sort((a: any, b: any) => b.score - a.score);

    // Add mock students to make the community feel active
    const mockLeaderboardEntries = mockStudents.map((student) => {
      let score = 0;
      let metric = '';

      switch (category) {
        case 'progress':
          score = student.lessonsCompleted;
          metric = `${score} lessons completed`;
          break;
        case 'quizzes':
          score = student.quizAvg;
          metric = `${score}% avg score`;
          break;
        case 'engagement':
          score = student.discussions;
          metric = `${score} discussions`;
          break;
        default:
          score = student.lessonsCompleted;
          metric = `${score} lessons`;
      }

      return {
        id: student.id,
        name: student.name,
        email: `${student.id}@student.section8mastery.com`,
        score,
        metric,
        city: student.city,
        avatar: student.avatar,
        isMock: true,
      };
    });

    // Combine real and mock students
    const combinedLeaderboard = [...leaderboard, ...mockLeaderboardEntries];
    
    // Sort combined leaderboard
    combinedLeaderboard.sort((a: any, b: any) => b.score - a.score);

    // Add ranks
    const rankedLeaderboard = combinedLeaderboard.map((entry: any, index: number) => ({
      ...entry,
      rank: index + 1,
    }));

    return NextResponse.json({ leaderboard: rankedLeaderboard });
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    return NextResponse.json({ error: 'Failed to fetch leaderboard' }, { status: 500 });
  }
}
