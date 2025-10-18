import { Button } from "./ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import {
  TrendingUp,
  Target,
  PieChart,
  Shield,
  Zap,
  BarChart3,
} from "lucide-react";

interface LandingPageProps {
  onLogin: () => void;
  onSignup: () => void;
}

export function LandingPage({ onLogin, onSignup }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Navigation */}
      <nav className="container mx-auto px-4 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <img
            src="/logo.png"
            alt="SmartSaver Logo"
            className="h-8 w-8"
          />
          <span className="text-slate-900">SmartSaver</span>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={onLogin}>
            Log In
          </Button>
          <Button onClick={onSignup}>Sign Up</Button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <div className="max-w-3xl mx-auto space-y-6">
          <h1 className="text-slate-900 text-5xl">
            Take Control of Your Finances
          </h1>
          <p className="text-slate-600 text-xl">
            Track expenses, visualize spending trends, and achieve your savings
            goals with our simple and powerful budget tracker.
          </p>
          <div className="flex gap-4 justify-center pt-4">
            <Button size="lg" onClick={onSignup}>
              Get Started Free
            </Button>
            <Button size="lg" variant="outline" onClick={onLogin}>
              Log In
            </Button>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="container mx-auto px-4 py-20">
        <div className="text-center mb-12">
          <h2 className="text-slate-900 mb-3">
            Everything You Need to Manage Your Money
          </h2>
          <p className="text-slate-600">
            Powerful features designed to help you achieve financial freedom
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto">
          <Card>
            <CardHeader>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-2">
                <TrendingUp className="h-6 w-6 text-blue-600" />
              </div>
              <CardTitle>Expense Tracking</CardTitle>
              <CardDescription>
                Easily log and categorize your daily expenses to understand
                where your money goes
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-2">
                <PieChart className="h-6 w-6 text-purple-600" />
              </div>
              <CardTitle>Visual Insights</CardTitle>
              <CardDescription>
                Beautiful charts and graphs help you visualize spending patterns
                and trends
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-2">
                <Target className="h-6 w-6 text-green-600" />
              </div>
              <CardTitle>Savings Goals</CardTitle>
              <CardDescription>
                Set financial goals and track your progress towards achieving
                them
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-2">
                <BarChart3 className="h-6 w-6 text-orange-600" />
              </div>
              <CardTitle>Spending Trends</CardTitle>
              <CardDescription>
                Track your spending over time and identify areas for improvement
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <div className="w-12 h-12 bg-pink-100 rounded-lg flex items-center justify-center mb-2">
                <Zap className="h-6 w-6 text-pink-600" />
              </div>
              <CardTitle>Quick & Easy</CardTitle>
              <CardDescription>
                Simple interface makes logging expenses fast and effortless
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-2">
                <Shield className="h-6 w-6 text-indigo-600" />
              </div>
              <CardTitle>Secure & Private</CardTitle>
              <CardDescription>
                Your financial data is encrypted and securely stored
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20">
        <Card className="bg-gradient-to-br from-blue-600 to-purple-600 border-0 text-white">
          <CardContent className="py-16 text-center">
            <h2 className="text-white mb-4">
              Ready to Start Your Financial Journey?
            </h2>
            <p className="text-blue-100 mb-8 max-w-2xl mx-auto">
              Join thousands of users who are already taking control of their
              finances with Budget Tracker
            </p>
            <Button size="lg" variant="secondary" onClick={onSignup}>
              Create Your Free Account
            </Button>
          </CardContent>
        </Card>
      </section>

      {/* Footer */}
      <footer className="container mx-auto px-4 py-8 text-center text-slate-500 border-t border-slate-200">
        <p>© 2025 SamrtSaver. All rights reserved.</p>
      </footer>
    </div>
  );
}
