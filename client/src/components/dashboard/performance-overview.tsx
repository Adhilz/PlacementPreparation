import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle, Users, Clock } from "lucide-react";
import { TestSession } from "@shared/schema";

interface UserStats {
  testsCompleted: number;
  averageScore: number;
  gdParticipated: number;
  challengesCompleted: number;
}

export default function PerformanceOverview() {
  const { isAuthenticated } = useAuth();

  const { data: stats, isLoading: statsLoading } = useQuery<UserStats>({
    queryKey: ['/api/analytics/user-stats'],
    enabled: isAuthenticated,
  });

  const { data: testSessions, isLoading: sessionsLoading } = useQuery<TestSession[]>({
    queryKey: ['/api/test-sessions'],
    enabled: isAuthenticated,
  });

  const isLoading = statsLoading || sessionsLoading;

  if (isLoading) {
    return (
      <Card className="glassmorphism border-white/20">
        <CardHeader>
          <CardTitle>Performance Overview</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="text-center">
                <Skeleton className="w-20 h-20 rounded-full mx-auto mb-2" />
                <Skeleton className="h-4 w-16 mx-auto" />
              </div>
            ))}
          </div>
          <div>
            <Skeleton className="h-5 w-24 mb-3" />
            <div className="space-y-3">
              {[...Array(2)].map((_, i) => (
                <Skeleton key={i} className="h-16 w-full rounded-lg" />
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const aptitudeScore = stats?.averageScore || 0;
  const codingScore = Math.min(100, (stats?.challengesCompleted || 0) * 20); // Simple scoring

  const recentActivities = [
    {
      title: "Logical Reasoning Test",
      score: "92%",
      time: "2 hours ago",
      type: "test",
      icon: CheckCircle,
      color: "text-green-500"
    },
    {
      title: "GD: AI in Healthcare", 
      score: "Active participation",
      time: "1 day ago",
      type: "discussion",
      icon: Users,
      color: "text-blue-500"
    }
  ];

  return (
    <Card className="glassmorphism border-white/20 hover-lift" data-testid="performance-overview">
      <CardHeader>
        <CardTitle className="text-xl text-gray-900 dark:text-white">Performance Overview</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Progress Rings */}
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center" data-testid="aptitude-progress">
            <div className="relative w-20 h-20 mx-auto mb-2">
              <svg className="w-20 h-20" viewBox="0 0 36 36">
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="#E5E7EB"
                  strokeWidth="3"
                />
                <path
                  className="progress-ring"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="#6366F1"
                  strokeWidth="3"
                  strokeDasharray={`${aptitudeScore}, 100`}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-lg font-bold text-gray-900 dark:text-white">{aptitudeScore}%</span>
              </div>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Aptitude</p>
          </div>
          
          <div className="text-center" data-testid="coding-progress">
            <div className="relative w-20 h-20 mx-auto mb-2">
              <svg className="w-20 h-20" viewBox="0 0 36 36">
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="#E5E7EB"
                  strokeWidth="3"
                />
                <path
                  className="progress-ring"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="#EC4899"
                  strokeWidth="3"
                  strokeDasharray={`${codingScore}, 100`}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-lg font-bold text-gray-900 dark:text-white">{codingScore}%</span>
              </div>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Coding</p>
          </div>
        </div>
        
        {/* Recent Activity */}
        <div>
          <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Recent Activity</h4>
          <div className="space-y-3" data-testid="recent-activities">
            {recentActivities.map((activity, index) => (
              <div key={index} className="flex items-center space-x-3 p-3 bg-white/5 dark:bg-black/10 rounded-lg">
                <div className={`w-8 h-8 ${activity.color === 'text-green-500' ? 'bg-green-500' : 'bg-blue-500'} rounded-full flex items-center justify-center`}>
                  <activity.icon className="w-4 h-4 text-white" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{activity.title}</p>
                  <div className="flex items-center space-x-2">
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      {activity.type === 'test' ? `Score: ${activity.score}` : activity.score}
                    </p>
                    <span className="text-gray-400">•</span>
                    <p className="text-xs text-gray-600 dark:text-gray-400 flex items-center">
                      <Clock className="w-3 h-3 mr-1" />
                      {activity.time}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
