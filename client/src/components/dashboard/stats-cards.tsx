import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ClipboardCheck, TrendingUp, Users, Trophy } from "lucide-react";

interface UserStats {
  testsCompleted: number;
  averageScore: number;
  gdParticipated: number;
  challengesCompleted: number;
}

export default function StatsCards() {
  const { isAuthenticated } = useAuth();

  const { data: stats, isLoading } = useQuery<UserStats>({
    queryKey: ['/api/analytics/user-stats'],
    enabled: isAuthenticated,
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-16">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="glassmorphism border-white/20">
            <CardContent className="p-6">
              <Skeleton className="h-12 w-12 rounded-xl mb-4" />
              <Skeleton className="h-4 w-20 mb-2" />
              <Skeleton className="h-8 w-16" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const statsData = [
    {
      title: "Tests Completed",
      value: stats?.testsCompleted || 0,
      icon: ClipboardCheck,
      gradient: "from-primary to-purple-500",
      testId: "stat-tests-completed"
    },
    {
      title: "Average Score",
      value: `${stats?.averageScore || 0}%`,
      icon: TrendingUp,
      gradient: "from-cyan-500 to-blue-500",
      testId: "stat-average-score"
    },
    {
      title: "GD Participated",
      value: stats?.gdParticipated || 0,
      icon: Users,
      gradient: "from-pink-500 to-rose-500",
      testId: "stat-gd-participated"
    },
    {
      title: "Challenges Solved",
      value: stats?.challengesCompleted || 0,
      icon: Trophy,
      gradient: "from-green-500 to-emerald-500",
      testId: "stat-challenges-completed"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-16">
      {statsData.map((stat, index) => (
        <Card key={index} className="glassmorphism border-white/20 hover-lift" data-testid={stat.testId}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
              </div>
              <div className={`w-12 h-12 bg-gradient-to-r ${stat.gradient} rounded-xl flex items-center justify-center`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
