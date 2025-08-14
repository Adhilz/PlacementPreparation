import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GraduationCap, Brain, Users, Code, BarChart3, Sparkles } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen relative">
      {/* Floating Background Shapes */}
      <div className="fixed inset-0 overflow-hidden -z-10">
        <div className="absolute top-20 left-10 w-32 h-32 bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-full animate-float"></div>
        <div className="absolute top-60 right-10 w-24 h-24 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 rounded-full animate-float" style={{ animationDelay: '2s' }}></div>
        <div className="absolute bottom-20 left-20 w-40 h-40 bg-gradient-to-r from-primary/10 to-purple-500/10 rounded-full animate-float" style={{ animationDelay: '4s' }}></div>
      </div>

      {/* Navigation */}
      <nav className="glassmorphism sticky top-0 z-50 border-b border-white/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-primary to-purple-500 rounded-lg flex items-center justify-center">
                <GraduationCap className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900 dark:text-white">PlacePrep</span>
            </div>
            
            <Button 
              onClick={() => window.location.href = '/api/login'}
              className="bg-gradient-to-r from-primary to-purple-500 hover:shadow-lg transition-all"
              data-testid="button-login"
            >
              Get Started
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 animate-slide-up">
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 dark:text-white mb-6">
              Master Your
              <span className="bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">
                {" "}Placement Journey
              </span>
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto mb-8">
              Comprehensive preparation platform with AI-powered tests, group discussions, 
              and coding challenges to ace your placements.
            </p>
            <Button 
              size="lg"
              onClick={() => window.location.href = '/api/login'}
              className="bg-gradient-to-r from-primary to-purple-500 hover:shadow-lg transition-all px-8 py-4 text-lg"
              data-testid="button-get-started"
            >
              <Sparkles className="w-5 h-5 mr-2" />
              Start Your Journey
            </Button>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
            <Card className="glassmorphism hover-lift border-white/20">
              <CardHeader className="text-center pb-4">
                <div className="w-16 h-16 bg-gradient-to-r from-primary to-purple-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Brain className="w-8 h-8 text-white" />
                </div>
                <CardTitle>AI-Powered Tests</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 dark:text-gray-300 text-center">
                  Adaptive aptitude tests with AI-generated questions tailored to your skill level.
                </p>
              </CardContent>
            </Card>

            <Card className="glassmorphism hover-lift border-white/20">
              <CardHeader className="text-center pb-4">
                <div className="w-16 h-16 bg-gradient-to-r from-pink-500 to-rose-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Users className="w-8 h-8 text-white" />
                </div>
                <CardTitle>Group Discussions</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 dark:text-gray-300 text-center">
                  Real-time discussions with AI-generated topics to improve your communication skills.
                </p>
              </CardContent>
            </Card>

            <Card className="glassmorphism hover-lift border-white/20">
              <CardHeader className="text-center pb-4">
                <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Code className="w-8 h-8 text-white" />
                </div>
                <CardTitle>Coding Challenges</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 dark:text-gray-300 text-center">
                  Weekly coding problems with leaderboards to track your progress.
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Stats Section */}
          <div className="glassmorphism rounded-3xl p-8 mb-16">
            <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-8">
              Trusted by Students Worldwide
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
              <div>
                <div className="text-4xl font-bold text-primary mb-2">10K+</div>
                <div className="text-gray-600 dark:text-gray-300">Students Prepared</div>
              </div>
              <div>
                <div className="text-4xl font-bold text-purple-500 mb-2">500K+</div>
                <div className="text-gray-600 dark:text-gray-300">Questions Solved</div>
              </div>
              <div>
                <div className="text-4xl font-bold text-pink-500 mb-2">95%</div>
                <div className="text-gray-600 dark:text-gray-300">Success Rate</div>
              </div>
            </div>
          </div>

          {/* CTA Section */}
          <div className="text-center">
            <Card className="glassmorphism border-white/20 max-w-2xl mx-auto">
              <CardContent className="p-8">
                <BarChart3 className="w-16 h-16 text-primary mx-auto mb-4" />
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                  Ready to Excel in Your Placement?
                </h3>
                <p className="text-gray-600 dark:text-gray-300 mb-6">
                  Join thousands of students who have successfully prepared for their dream jobs 
                  with our comprehensive platform.
                </p>
                <Button 
                  size="lg"
                  onClick={() => window.location.href = '/api/login'}
                  className="bg-gradient-to-r from-primary to-purple-500 hover:shadow-lg transition-all px-8 py-4"
                  data-testid="button-join-now"
                >
                  Join Now - It's Free
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
