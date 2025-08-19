
import { Button } from './ui/button';
import { ArrowRight, Github, Twitter, Linkedin, Menu } from 'lucide-react';
import { motion } from 'framer-motion';

interface LandingPageProps {
  onGetStarted: () => void;
}

export function LandingPage({ onGetStarted }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-blue-900 text-white overflow-hidden relative">
      {/* Skip to main content link for accessibility */}
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div 
          className="absolute top-20 left-10 w-32 h-32 bg-purple-500/20 rounded-full blur-xl"
          animate={{ 
            x: [0, 30, 0],
            y: [0, -20, 0],
            scale: [1, 1.1, 1]
          }}
          transition={{ 
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div 
          className="absolute top-40 right-20 w-24 h-24 bg-blue-500/20 rounded-full blur-lg"
          animate={{ 
            x: [0, -25, 0],
            y: [0, 25, 0],
            scale: [1, 0.9, 1]
          }}
          transition={{ 
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div 
          className="absolute bottom-32 left-1/4 w-40 h-40 bg-pink-500/10 rounded-full blur-2xl"
          animate={{ 
            x: [0, 40, 0],
            y: [0, -30, 0]
          }}
          transition={{ 
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div 
          className="absolute top-1/2 right-1/3 w-20 h-20 bg-cyan-400/20 rounded-full blur-lg"
          animate={{ 
            rotate: [0, 360],
            scale: [1, 1.2, 1]
          }}
          transition={{ 
            duration: 12,
            repeat: Infinity,
            ease: "linear"
          }}
        />
      </div>

      {/* Header Navigation */}
      <header className="relative z-10 p-6 flex items-center justify-between max-w-7xl mx-auto">
        <motion.div 
          className="flex items-center space-x-2"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-lg">P</span>
          </div>
          <span className="text-xl font-semibold">Phoenix Wealth Builder</span>
        </motion.div>
        
        <motion.nav 
          className="hidden md:flex items-center space-x-8"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <a href="#features" className="text-gray-300 hover:text-white transition-colors">Features</a>
          <a href="#how-it-works" className="text-gray-300 hover:text-white transition-colors">How it Works</a>
          <a href="#pricing" className="text-gray-300 hover:text-white transition-colors">Pricing</a>
          <a href="#about" className="text-gray-300 hover:text-white transition-colors">About</a>
          <a href="#contact" className="text-gray-300 hover:text-white transition-colors">Contact</a>
        </motion.nav>

        <motion.div 
          className="flex items-center space-x-4"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <div className="hidden md:flex items-center space-x-3">
            <a href="#" aria-label="GitHub" className="text-gray-400 hover:text-white transition-colors">
              <Github className="w-5 h-5" />
            </a>
            <a href="#" aria-label="Twitter" className="text-gray-400 hover:text-white transition-colors">
              <Twitter className="w-5 h-5" />
            </a>
            <a href="#" aria-label="LinkedIn" className="text-gray-400 hover:text-white transition-colors">
              <Linkedin className="w-5 h-5" />
            </a>
          </div>
          <Button variant="outline" size="icon-sm" className="md:hidden border-gray-600 text-gray-300">
            <Menu className="w-4 h-4" />
          </Button>
        </motion.div>
      </header>

      {/* Main Content */}
      <main id="main-content" className="relative z-10 flex flex-col lg:flex-row items-center justify-between min-h-[calc(100vh-120px)] px-6 max-w-7xl mx-auto">
        {/* Left Content */}
        <div className="flex-1 space-y-8 lg:pr-12">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
          >
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold leading-tight">
              A Smart{' '}
              <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-purple-600 bg-clip-text text-transparent">
                Financial
              </span>
              .{' '}
              <br />
              <span className="text-white">Scalable Wellness.</span>
            </h1>
          </motion.div>
          
          <motion.p 
            className="text-lg md:text-xl text-gray-300 max-w-2xl leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
          >
            Our technology empowers individuals with variable income and non-conventional 
            credit histories. AI-based financial readiness scoring, adaptive planning, and 
            community support enables unlimited financial growth.
          </motion.p>

          {/* Call to Action Buttons */}
          <motion.div 
            className="flex flex-col sm:flex-row gap-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.7 }}
          >
            <Button 
              size="xl" 
              variant="primary"
              onClick={onGetStarted}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white border-0 px-8 py-3 text-lg font-semibold"
              rightIcon={<ArrowRight className="w-5 h-5" />}
            >
              Get Started
            </Button>
            <Button 
              size="xl" 
              variant="outline"
              className="border-gray-600 text-gray-300 hover:bg-gray-800 hover:text-white px-8 py-3 text-lg font-semibold"
            >
              Learn More
            </Button>
          </motion.div>
        </div>

        {/* Right Content - Animated Illustration */}
        <motion.div 
          className="flex-1 relative w-full max-w-2xl mt-12 lg:mt-0"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.5 }}
        >
          <div className="relative w-full h-96 lg:h-[500px]">
            {/* Main Central Hub */}
            <motion.div 
              className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full shadow-2xl"
              animate={{ 
                scale: [1, 1.05, 1],
                rotate: [0, 5, -5, 0]
              }}
              transition={{ 
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            >
              <div className="absolute inset-4 bg-white/20 rounded-full flex items-center justify-center">
                <span className="text-2xl font-bold">$</span>
              </div>
            </motion.div>

            {/* Floating Cards */}
            <motion.div 
              className="absolute top-12 left-8 bg-gray-800/80 backdrop-blur-sm rounded-lg p-4 border border-gray-700"
              animate={{ 
                y: [0, -10, 0],
                rotate: [0, 2, 0]
              }}
              transition={{ 
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            >
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-sm font-semibold">Score: 720</span>
              </div>
            </motion.div>

            <motion.div 
              className="absolute top-20 right-12 bg-gray-800/80 backdrop-blur-sm rounded-lg p-4 border border-gray-700"
              animate={{ 
                y: [0, 15, 0],
                rotate: [0, -2, 0]
              }}
              transition={{ 
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 1
              }}
            >
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-blue-400 rounded-full animate-pulse"></div>
                <span className="text-sm font-semibold">$2,450</span>
              </div>
            </motion.div>

            <motion.div 
              className="absolute bottom-16 left-16 bg-gray-800/80 backdrop-blur-sm rounded-lg p-4 border border-gray-700"
              animate={{ 
                y: [0, -8, 0],
                rotate: [0, 1, 0]
              }}
              transition={{ 
                duration: 3.5,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 0.5
              }}
            >
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-purple-400 rounded-full animate-pulse"></div>
                <span className="text-sm font-semibold">Goal: 85%</span>
              </div>
            </motion.div>

            <motion.div 
              className="absolute bottom-12 right-8 bg-gray-800/80 backdrop-blur-sm rounded-lg p-4 border border-gray-700"
              animate={{ 
                y: [0, 12, 0],
                rotate: [0, -1, 0]
              }}
              transition={{ 
                duration: 4.5,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 2
              }}
            >
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-yellow-400 rounded-full animate-pulse"></div>
                <span className="text-sm font-semibold">Rent +15</span>
              </div>
            </motion.div>

            {/* Connection Lines */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none">
              <motion.path
                d="M 160 200 Q 200 150 280 120"
                stroke="url(#gradient1)"
                strokeWidth="2"
                fill="none"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 2, repeat: Infinity, repeatType: "reverse" }}
              />
              <motion.path
                d="M 280 280 Q 240 320 160 300"
                stroke="url(#gradient2)"
                strokeWidth="2"
                fill="none"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 2.5, repeat: Infinity, repeatType: "reverse", delay: 0.5 }}
              />
              <motion.path
                d="M 160 200 Q 120 250 140 320"
                stroke="url(#gradient3)"
                strokeWidth="2"
                fill="none"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 3, repeat: Infinity, repeatType: "reverse", delay: 1 }}
              />
              
              <defs>
                <linearGradient id="gradient1" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0" />
                  <stop offset="50%" stopColor="#8B5CF6" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#EC4899" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="gradient2" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#3B82F6" stopOpacity="0" />
                  <stop offset="50%" stopColor="#3B82F6" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="gradient3" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#F59E0B" stopOpacity="0" />
                  <stop offset="50%" stopColor="#F59E0B" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
                </linearGradient>
              </defs>
            </svg>

            {/* Orbital Elements */}
            <motion.div 
              className="absolute top-1/2 left-1/2 w-80 h-80 border border-purple-500/20 rounded-full transform -translate-x-1/2 -translate-y-1/2"
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            >
              <motion.div 
                className="absolute top-0 left-1/2 w-4 h-4 bg-purple-400 rounded-full transform -translate-x-1/2 -translate-y-1/2"
                animate={{ 
                  scale: [1, 1.5, 1],
                  opacity: [0.7, 1, 0.7]
                }}
                transition={{ 
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              />
            </motion.div>

            <motion.div 
              className="absolute top-1/2 left-1/2 w-60 h-60 border border-blue-500/20 rounded-full transform -translate-x-1/2 -translate-y-1/2"
              animate={{ rotate: -360 }}
              transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
            >
              <motion.div 
                className="absolute bottom-0 left-1/2 w-3 h-3 bg-blue-400 rounded-full transform -translate-x-1/2 translate-y-1/2"
                animate={{ 
                  scale: [1, 1.3, 1],
                  opacity: [0.6, 1, 0.6]
                }}
                transition={{ 
                  duration: 1.5,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              />
            </motion.div>

            {/* Chart Elements */}
            <motion.div 
              className="absolute top-8 right-4 w-20 h-16"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1, duration: 0.8 }}
            >
              <svg viewBox="0 0 80 64" className="w-full h-full">
                <motion.rect
                  x="10" y="40" width="8" height="20"
                  fill="#8B5CF6"
                  initial={{ height: 0 }}
                  animate={{ height: 20 }}
                  transition={{ delay: 1.2, duration: 0.8 }}
                />
                <motion.rect
                  x="25" y="25" width="8" height="35"
                  fill="#EC4899"
                  initial={{ height: 0 }}
                  animate={{ height: 35 }}
                  transition={{ delay: 1.4, duration: 0.8 }}
                />
                <motion.rect
                  x="40" y="15" width="8" height="45"
                  fill="#3B82F6"
                  initial={{ height: 0 }}
                  animate={{ height: 45 }}
                  transition={{ delay: 1.6, duration: 0.8 }}
                />
                <motion.rect
                  x="55" y="30" width="8" height="30"
                  fill="#10B981"
                  initial={{ height: 0 }}
                  animate={{ height: 30 }}
                  transition={{ delay: 1.8, duration: 0.8 }}
                />
              </svg>
            </motion.div>

            {/* Progress Ring */}
            <motion.div 
              className="absolute bottom-4 left-4 w-16 h-16"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 1.5, duration: 0.8 }}
            >
              <svg viewBox="0 0 64 64" className="w-full h-full transform -rotate-90">
                <circle
                  cx="32" cy="32" r="28"
                  fill="none"
                  stroke="#374151"
                  strokeWidth="4"
                />
                <motion.circle
                  cx="32" cy="32" r="28"
                  fill="none"
                  stroke="url(#progressGradient)"
                  strokeWidth="4"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 0.75 }}
                  transition={{ delay: 2, duration: 2, ease: "easeOut" }}
                  style={{
                    strokeDasharray: "176",
                    strokeDashoffset: "44"
                  }}
                />
                <defs>
                  <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#8B5CF6" />
                    <stop offset="100%" stopColor="#EC4899" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex items-center justify-center text-xs font-bold">
                75%
              </div>
            </motion.div>
          </div>
        </motion.div>
      </main>

      {/* Features Preview Section */}
      <motion.section 
        id="features"
        className="relative z-10 py-20 px-6 max-w-6xl mx-auto"
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 1 }}
      >
        <div className="grid md:grid-cols-3 gap-8">
          <motion.div 
            className="text-center space-y-4"
            whileHover={{ scale: 1.05 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl mx-auto flex items-center justify-center">
              <span className="text-2xl">📊</span>
            </div>
            <h3 className="text-xl font-semibold">Financial Readiness Score</h3>
            <p className="text-gray-400">
              Get a personalized score based on your unique financial situation, not just traditional credit history.
            </p>
          </motion.div>
          
          <motion.div 
            className="text-center space-y-4"
            whileHover={{ scale: 1.05 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl mx-auto flex items-center justify-center">
              <span className="text-2xl">🎯</span>
            </div>
            <h3 className="text-xl font-semibold">Adaptive Planning</h3>
            <p className="text-gray-400">
              Dynamic financial guidance that adjusts to your variable income and changing circumstances.
            </p>
          </motion.div>
          
          <motion.div 
            className="text-center space-y-4"
            whileHover={{ scale: 1.05 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-teal-500 rounded-2xl mx-auto flex items-center justify-center">
              <span className="text-2xl">👥</span>
            </div>
            <h3 className="text-xl font-semibold">Community Support</h3>
            <p className="text-gray-400">
              Connect with others on similar financial journeys and learn from expert-led sessions.
            </p>
          </motion.div>
        </div>
      </motion.section>

      {/* Stats Section */}
      <motion.section 
        className="relative z-10 py-16 px-6"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 1.2 }}
      >
        <div className="max-w-4xl mx-auto">
          <div className="bg-gray-800/30 backdrop-blur-sm rounded-2xl border border-gray-700 p-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              <motion.div
                whileHover={{ scale: 1.1 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <div className="text-3xl font-bold text-purple-400">10K+</div>
                <div className="text-gray-400 text-sm">Active Users</div>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.1 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <div className="text-3xl font-bold text-pink-400">$2M+</div>
                <div className="text-gray-400 text-sm">Goals Achieved</div>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.1 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <div className="text-3xl font-bold text-blue-400">95%</div>
                <div className="text-gray-400 text-sm">Score Improvement</div>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.1 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <div className="text-3xl font-bold text-green-400">24/7</div>
                <div className="text-gray-400 text-sm">AI Support</div>
              </motion.div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Bottom CTA */}
      <motion.section 
        className="relative z-10 py-20 px-6 text-center"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 1.4 }}
      >
        <div className="max-w-3xl mx-auto space-y-8">
          <h2 className="text-3xl md:text-4xl font-bold">
            Ready to Transform Your{' '}
            <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              Financial Future
            </span>
            ?
          </h2>
          <p className="text-xl text-gray-300">
            Join thousands of others building financial wellness with Phoenix Wealth Builder.
          </p>
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Button 
              size="xl" 
              variant="primary"
              onClick={onGetStarted}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white border-0 px-12 py-4 text-lg font-semibold"
              rightIcon={<ArrowRight className="w-5 h-5" />}
            >
              Start Your Journey
            </Button>
          </motion.div>
        </div>
      </motion.section>

      {/* Footer */}
      <motion.footer 
        className="relative z-10 border-t border-gray-800 py-8 px-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 1.6 }}
      >
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between">
          <div className="flex items-center space-x-2 mb-4 md:mb-0">
            <div className="w-6 h-6 bg-gradient-to-r from-purple-500 to-pink-500 rounded flex items-center justify-center">
              <span className="text-white font-bold text-sm">P</span>
            </div>
            <span className="font-semibold">Phoenix Wealth Builder</span>
          </div>
          <div className="text-gray-400 text-sm">
            © 2025 Phoenix Wealth Builder. All rights reserved.
          </div>
        </div>
      </motion.footer>
    </div>
  );
}