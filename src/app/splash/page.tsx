"use client";

import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Leaf, BarChart, Zap, Users, TrendingUp, ArrowRight, CheckCircle, PlayCircle } from "lucide-react";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";

const features = [
  {
    icon: <BarChart className="w-6 h-6 text-blue-500" />,
    title: "Track Consumption",
    description: "Log your daily oil usage with our intuitive dashboard"
  },
  {
    icon: <TrendingUp className="w-6 h-6 text-green-500" />,
    title: "Monitor Progress",
    description: "Visualize your oil consumption trends over time"
  },
  {
    icon: <Zap className="w-6 h-6 text-amber-500" />,
    title: "AI Insights",
    description: "Get personalized recommendations to reduce oil intake"
  },
  {
    icon: <Users className="w-6 h-6 text-purple-500" />,
    title: "Community",
    description: "Join a community of health-conscious individuals"
  }
];

const stats = [
  { value: "10%", label: "Reduction Target" },
  { value: "50K+", label: "Active Users" },
  { value: "1M+", label: "Liters Saved" },
  { value: "4.9★", label: "User Rating" }
];

export default function WebAppHome() {
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <div className="h-8 w-8 rounded-md bg-gradient-to-r from-amber-500 to-amber-600 flex items-center justify-center text-white font-bold">
                OS
              </div>
              <span className="ml-2 text-xl font-bold bg-gradient-to-r from-amber-600 to-amber-800 bg-clip-text text-transparent">
                OilSmart
              </span>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/features" className="text-gray-600 hover:text-gray-900 text-sm font-medium">
                Features
              </Link>
              <Link href="/pricing" className="text-gray-600 hover:text-gray-900 text-sm font-medium">
                Pricing
              </Link>
              <Link href="/signin" className="text-gray-600 hover:text-amber-600 text-sm font-medium">
                Sign In
              </Link>
              <Button asChild variant="default" className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700">
                <Link href="/dashboard">Go to Dashboard <ArrowRight className="ml-2 h-4 w-4" /></Link>
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 leading-tight">
                  Smarter Oil Consumption
                </h1>
                <p className="text-xl text-gray-600 mb-8 max-w-lg">
                  Join India's mission to reduce edible oil consumption by 10% with our AI-powered platform that helps you track, analyze, and optimize your oil usage.
                </p>
                <div className="flex">
                  <Button 
                    asChild 
                    size="lg" 
                    className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 px-8 py-6 text-lg font-medium"
                  >
                    <Link href="/signup">Get Started for Free</Link>
                  </Button>
                </div>
              </motion.div>
            </div>
            <motion.div 
              className="relative"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.2 }}
            >
              <div className="relative bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-200">
                <div className="bg-gray-900 px-4 py-2 flex items-center">
                  <div className="flex space-x-2">
                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                    <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  </div>
                  <div className="flex-1 text-center text-gray-400 text-sm">
                    dashboard.oilsmart.app
                  </div>
                </div>
                <div className="p-6">
                  <div className="bg-gray-50 rounded-lg p-6">
                    <div className="flex justify-between items-center mb-6">
                      <h3 className="text-lg font-semibold text-gray-900">Weekly Oil Consumption</h3>
                      <div className="text-sm text-gray-500">Last 7 days</div>
                    </div>
                    <div className="h-48 bg-gradient-to-b from-amber-50 to-white rounded-lg mb-6 flex items-end p-4">
                      {[30, 45, 60, 40, 35, 25, 20].map((value, i) => (
                        <div key={i} className="flex-1 flex flex-col items-center">
                          <div 
                            className="w-8 bg-gradient-to-t from-amber-400 to-amber-300 rounded-t-sm" 
                            style={{ height: `${value}%` }}
                          ></div>
                          <div className="text-xs text-gray-500 mt-1">
                            {['M', 'T', 'W', 'T', 'F', 'S', 'S'][i]}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="bg-white p-3 rounded-lg border border-gray-100 shadow-sm">
                        <div className="text-sm text-gray-500">Today</div>
                        <div className="text-xl font-bold text-gray-900">20ml</div>
                        <div className="text-xs text-green-500 flex items-center">
                          <TrendingUp className="w-3 h-3 mr-1" /> 15% less
                        </div>
                      </div>
                      <div className="bg-white p-3 rounded-lg border border-gray-100 shadow-sm">
                        <div className="text-sm text-gray-500">Weekly Avg</div>
                        <div className="text-xl font-bold text-gray-900">36ml</div>
                        <div className="text-xs text-green-500 flex items-center">
                          <TrendingUp className="w-3 h-3 mr-1" /> 8% less
                        </div>
                      </div>
                      <div className="bg-white p-3 rounded-lg border border-gray-100 shadow-sm">
                        <div className="text-sm text-gray-500">Monthly Goal</div>
                        <div className="text-xl font-bold text-gray-900">85%</div>
                        <div className="h-1.5 bg-gray-200 rounded-full mt-2 overflow-hidden">
                          <div className="h-full bg-amber-500 rounded-full" style={{ width: '85%' }}></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute -bottom-4 -right-4 bg-white p-3 rounded-lg shadow-lg border border-gray-200">
                <div className="flex items-center text-sm font-medium text-gray-900">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                  <span>AI Analysis Complete</span>
                </div>
                <div className="text-xs text-gray-500 mt-1">3 new recommendations</div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

{/* Features Section */}
      <div id="features" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Everything you need to track and reduce oil consumption</h2>
            <p className="text-lg text-gray-600">
              Our platform provides powerful tools to help you make better choices about your oil consumption and improve your health.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div 
                key={feature.title}
                className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <div className="w-12 h-12 rounded-lg bg-amber-50 flex items-center justify-center mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* How It Works */}
      <div className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">How It Works</h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Get started with OilSmart in just a few simple steps
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: '1',
                title: 'Sign Up & Set Goals',
                description: 'Create your account and set your personal oil consumption goals.'
              },
              {
                step: '2',
                title: 'Log Your Meals',
                description: 'Easily track your oil usage with our simple logging tools.'
              },
              {
                step: '3',
                title: 'Get Insights',
                description: 'Receive personalized recommendations to reduce your oil intake.'
              }
            ].map((item, index) => (
              <motion.div 
                key={item.step}
                className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center font-bold text-lg mb-4">
                  {item.step}
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-gray-600">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-gradient-to-r from-amber-500 to-amber-600 py-20">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-white mb-6">Ready to take control of your oil consumption?</h2>
          <p className="text-xl text-amber-100 mb-8 max-w-2xl mx-auto">
            Join thousands of health-conscious individuals who are already making smarter choices with OilSmart.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              asChild 
              size="lg" 
              className="bg-white text-amber-700 hover:bg-gray-100 px-8 py-6 text-lg font-semibold"
            >
              <Link href="/signup">Start Your Free Trial</Link>
            </Button>
            <Button 
              asChild 
              variant="outline" 
              size="lg" 
              className="border-white text-white hover:bg-amber-600 hover:border-amber-600 px-8 py-6 text-lg font-semibold"
            >
              <Link href="/demo">Request a Demo</Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center mb-4">
                <div className="h-8 w-8 rounded-md bg-gradient-to-r from-amber-500 to-amber-600 flex items-center justify-center text-white font-bold mr-2">
                  OS
                </div>
                <span className="text-xl font-bold text-white">OilSmart</span>
              </div>
              <p className="text-sm text-gray-400">
                Helping India reduce oil consumption for a healthier future.
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Product</h3>
              <ul className="space-y-2">
                {['Features', 'Pricing', 'Integrations', 'Updates'].map((item) => (
                  <li key={item}>
                    <Link href={`/${item.toLowerCase()}`} className="text-sm text-gray-400 hover:text-white">
                      {item}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Company</h3>
              <ul className="space-y-2">
                {['About', 'Blog', 'Careers', 'Contact'].map((item) => (
                  <li key={item}>
                    <Link href={`/${item.toLowerCase()}`} className="text-sm text-gray-400 hover:text-white">
                      {item}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Legal</h3>
              <ul className="space-y-2">
                {['Privacy', 'Terms', 'Security', 'GDPR'].map((item) => (
                  <li key={item}>
                    <Link href={`/${item.toLowerCase()}`} className="text-sm text-gray-400 hover:text-white">
                      {item}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="mt-12 pt-8 border-t border-gray-800 text-sm text-gray-400 text-center">
            <p>© {new Date().getFullYear()} OilSmart Technologies. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
