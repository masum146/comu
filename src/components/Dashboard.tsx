import React from 'react';
import { motion } from 'motion/react';
import { Shield, Key, Users, Activity, CheckCircle2 } from 'lucide-react';

interface DashboardProps {
  user: any;
}

export default function Dashboard({ user }: DashboardProps) {
  const stats = [
    { label: 'Security Score', value: '98%', icon: Shield, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'Active Sessions', value: '2', icon: Activity, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Login Attempts', value: '14', icon: Key, color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { label: 'Team Members', value: '5', icon: Users, color: 'text-violet-600', bg: 'bg-violet-50' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-12"
      >
        <h1 className="text-4xl font-bold text-gray-900 mb-2">
          Welcome back, <span className="text-indigo-600">{user.name}</span>!
        </h1>
        <p className="text-gray-500 text-lg">Your account is secure and up to date.</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className={`w-12 h-12 ${stat.bg} rounded-xl flex items-center justify-center mb-4`}>
              <stat.icon className={`w-6 h-6 ${stat.color}`} />
            </div>
            <p className="text-sm font-medium text-gray-500 mb-1">{stat.label}</p>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-8 rounded-2xl border border-gray-100 shadow-sm">
          <h3 className="text-xl font-bold text-gray-900 mb-6">Recent Security Activity</h3>
          <div className="space-y-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-start gap-4 pb-6 border-b border-gray-50 last:border-0 last:pb-0">
                <div className="bg-green-50 p-2 rounded-full">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Successful Login from Chrome on macOS</p>
                  <p className="text-sm text-gray-500 mt-1">April 16, 2026 at 10:45 AM • IP: 192.168.1.1</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-indigo-600 p-8 rounded-2xl text-white relative overflow-hidden">
          <div className="relative z-10">
            <h3 className="text-xl font-bold mb-4">Upgrade to Pro</h3>
            <p className="text-indigo-100 mb-6">Get advanced security features and unlimited team members.</p>
            <button className="w-full bg-white text-indigo-600 py-3 rounded-xl font-bold hover:bg-indigo-50 transition-colors">
              Learn More
            </button>
          </div>
          <div className="absolute -right-8 -bottom-8 w-48 h-48 bg-indigo-500 rounded-full opacity-20 blur-3xl"></div>
          <div className="absolute -left-8 -top-8 w-32 h-32 bg-indigo-400 rounded-full opacity-20 blur-2xl"></div>
        </div>
      </div>
    </div>
  );
}
