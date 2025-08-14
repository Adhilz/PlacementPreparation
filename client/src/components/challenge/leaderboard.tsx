import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Trophy, Medal, Award } from "lucide-react";
import type { ChallengeSubmission, User } from "@shared/schema";

interface LeaderboardProps {
  leaderboard: (ChallengeSubmission & { user: User })[];
  isLoading: boolean;
  currentUserId?: string;
}

export default function Leaderboard({ leaderboard, isLoading, currentUserId }: LeaderboardProps) {
  const getInitials = (firstName?: string, lastName?: string) => {
    if (!firstName && !lastName) return 'U';
    return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase();
  };

  const getUserName = (user: User) => {
    if (user.firstName && user.lastName) {
      return `${user.firstName} ${user.lastName}`;
    }
    return user.email || 'Anonymous';
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1: return Trophy;
      case 2: return Medal;
      case 3: return Award;
      default: return null;
    }
  };

  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1: return 'text-yellow-500';
      case 2: return 'text-gray-400';
      case 3: return 'text-orange-500';
      default: return 'text-gray-600 dark:text-gray-400';
    }
  };

  const getRankBg = (rank: number) => {
    switch (rank) {
      case 1: return 'bg-yellow-500';
      case 2: return 'bg-gray-400';
      case 3: return 'bg-orange-500';
      default: return 'bg-gray-500';
    }
  };

  if (isLoading) {
    return (
      <Card className="glassmorphism border-white/20">
        <CardHeader>
          <CardTitle className="text-lg text-gray-900 dark:text-white flex items-center">
            <Trophy className="w-5 h-5 mr-2" />
            Leaderboard
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center space-x-3 p-3 bg-white/5 dark:bg-black/10 rounded-lg">
              <Skeleton className="w-6 h-6 rounded-full" />
              <Skeleton className="w-8 h-8 rounded-full" />
              <div className="flex-1">
                <Skeleton className="h-4 w-24 mb-1" />
                <Skeleton className="h-3 w-16" />
              </div>
              <Skeleton className="h-6 w-12 rounded-full" />
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  // Group submissions by user and get best score for each
  const userSubmissions = leaderboard.reduce((acc, submission) => {
    const userId = submission.userId;
    if (!acc[userId] || submission.points > acc[userId].points) {
      acc[userId] = submission;
    }
    return acc;
  }, {} as Record<string, ChallengeSubmission & { user: User }>);

  // Sort by points (descending) and submission time (ascending for ties)
  const sortedSubmissions = Object.values(userSubmissions)
    .sort((a, b) => {
      if (b.points !== a.points) {
        return b.points - a.points;
      }
      return new Date(a.submittedAt || 0).getTime() - new Date(b.submittedAt || 0).getTime();
    });

  if (sortedSubmissions.length === 0) {
    return (
      <Card className="glassmorphism border-white/20">
        <CardHeader>
          <CardTitle className="text-lg text-gray-900 dark:text-white flex items-center">
            <Trophy className="w-5 h-5 mr-2" />
            Leaderboard
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center p-8">
            <Trophy className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600 dark:text-gray-400">No submissions yet</p>
            <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">Be the first to solve this challenge!</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glassmorphism border-white/20" data-testid="leaderboard">
      <CardHeader>
        <CardTitle className="text-lg text-gray-900 dark:text-white flex items-center">
          <Trophy className="w-5 h-5 mr-2" />
          Leaderboard
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {sortedSubmissions.slice(0, 10).map((submission, index) => {
          const rank = index + 1;
          const RankIcon = getRankIcon(rank);
          const isCurrentUser = submission.userId === currentUserId;
          
          return (
            <div
              key={submission.id}
              className={`flex items-center space-x-3 p-3 rounded-lg transition-all ${
                isCurrentUser 
                  ? 'bg-primary/10 border border-primary/20' 
                  : 'bg-white/5 dark:bg-black/10 hover:bg-white/10 dark:hover:bg-black/20'
              }`}
              data-testid={`leaderboard-entry-${rank}`}
            >
              {/* Rank */}
              <div className="flex items-center justify-center w-6 h-6">
                {RankIcon ? (
                  <RankIcon className={`w-5 h-5 ${getRankColor(rank)}`} />
                ) : (
                  <span className={`w-6 h-6 ${getRankBg(rank)} text-white text-xs rounded-full flex items-center justify-center font-bold`}>
                    {rank}
                  </span>
                )}
              </div>

              {/* Avatar */}
              <Avatar className="w-8 h-8">
                <AvatarImage src={submission.user.profileImageUrl || undefined} />
                <AvatarFallback className="bg-gradient-to-r from-primary to-purple-500 text-white text-xs">
                  {getInitials(submission.user.firstName || undefined, submission.user.lastName || undefined)}
                </AvatarFallback>
              </Avatar>

              {/* User Info */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                  {isCurrentUser ? 'You' : getUserName(submission.user)}
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  {submission.submittedAt ? new Date(submission.submittedAt).toLocaleDateString() : 'No date'}
                </p>
              </div>

              {/* Points */}
              <div className="flex items-center space-x-2">
                <Badge 
                  variant={submission.isAccepted ? "default" : "secondary"}
                  className={submission.isAccepted ? "bg-green-500/20 text-green-600 dark:text-green-400" : ""}
                >
                  {submission.points} pts
                </Badge>
              </div>
            </div>
          );
        })}

        {/* Show current user if not in top 10 */}
        {sortedSubmissions.length > 10 && currentUserId && !sortedSubmissions.slice(0, 10).some(s => s.userId === currentUserId) && (
          <>
            <div className="flex items-center justify-center py-2">
              <div className="text-gray-400">...</div>
            </div>
            {(() => {
              const userSubmission = sortedSubmissions.find(s => s.userId === currentUserId);
              const userRank = sortedSubmissions.findIndex(s => s.userId === currentUserId) + 1;
              
              if (userSubmission) {
                return (
                  <div className="flex items-center space-x-3 p-3 bg-primary/10 border border-primary/20 rounded-lg">
                    <div className="flex items-center justify-center w-6 h-6">
                      <span className="w-6 h-6 bg-primary text-white text-xs rounded-full flex items-center justify-center font-bold">
                        {userRank}
                      </span>
                    </div>
                    <Avatar className="w-8 h-8">
                      <AvatarImage src={userSubmission.user.profileImageUrl || undefined} />
                      <AvatarFallback className="bg-gradient-to-r from-primary to-purple-500 text-white text-xs">
                        {getInitials(userSubmission.user.firstName || undefined, userSubmission.user.lastName || undefined)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">You</p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        {userSubmission.submittedAt ? new Date(userSubmission.submittedAt).toLocaleDateString() : 'No date'}
                      </p>
                    </div>
                    <Badge 
                      variant={userSubmission.isAccepted ? "default" : "secondary"}
                      className={userSubmission.isAccepted ? "bg-green-500/20 text-green-600 dark:text-green-400" : ""}
                    >
                      {userSubmission.points} pts
                    </Badge>
                  </div>
                );
              }
              return null;
            })()}
          </>
        )}
      </CardContent>
    </Card>
  );
}
