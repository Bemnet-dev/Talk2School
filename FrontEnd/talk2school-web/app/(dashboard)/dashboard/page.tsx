'use client';

import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
    Users,
    GraduationCap,
    Calendar,
    TrendingUp,
    ArrowRight,
    BookOpen,
    CheckSquare,
    MessageSquare,
    Clock,
} from 'lucide-react';
import Link from 'next/link';

const stats = [
    {
        title: 'Total Students',
        value: '1,234',
        change: '+12%',
        changeType: 'increase' as const,
        icon: Users,
        color: 'bg-blue-500',
    },
    {
        title: 'Attendance Rate',
        value: '94.5%',
        change: '+2.1%',
        changeType: 'increase' as const,
        icon: CheckSquare,
        color: 'bg-green-500',
    },
    {
        title: 'Active Teachers',
        value: '48',
        change: '+4',
        changeType: 'increase' as const,
        icon: GraduationCap,
        color: 'bg-purple-500',
    },
    {
        title: 'Upcoming Events',
        value: '12',
        change: '3 today',
        changeType: 'neutral' as const,
        icon: Calendar,
        color: 'bg-orange-500',
    },
];

const recentActivity = [
    {
        title: 'New Assignment Posted',
        description: 'Mathematics - Chapter 5 Quiz',
        time: '2 hours ago',
        icon: BookOpen,
    },
    {
        title: 'Grade Updated',
        description: 'English Literature - Essay submitted',
        time: '4 hours ago',
        icon: GraduationCap,
    },
    {
        title: 'Parent Message',
        description: 'Question about homework schedule',
        time: '5 hours ago',
        icon: MessageSquare,
    },
    {
        title: 'Attendance Submitted',
        description: 'Grade 10A - Morning session',
        time: '6 hours ago',
        icon: CheckSquare,
    },
];

const quickActions = [
    {
        title: 'Mark Attendance',
        description: 'Record student attendance',
        icon: Users,
        href: '/dashboard/attendance',
        color: 'bg-blue-500',
    },
    {
        title: 'Post Assignment',
        description: 'Create new assignment',
        icon: BookOpen,
        href: '/dashboard/materials',
        color: 'bg-green-500',
    },
    {
        title: 'Update Grades',
        description: 'Enter student grades',
        icon: GraduationCap,
        href: '/dashboard/grades',
        color: 'bg-purple-500',
    },
    {
        title: 'Schedule Event',
        description: 'Add to school calendar',
        icon: Calendar,
        href: '/dashboard/calendar',
        color: 'bg-orange-500',
    },
];

export default function DashboardPage() {
    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
                <p className="text-gray-600">Welcome back! Here's what's happening today.</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, index) => (
                    <motion.div
                        key={stat.title}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                    >
                        <Card className="p-6 hover:shadow-lg transition-shadow">
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <p className="text-sm font-medium text-gray-600 mb-1">
                                        {stat.title}
                                    </p>
                                    <p className="text-3xl font-bold text-gray-900 mb-2">
                                        {stat.value}
                                    </p>
                                    <p
                                        className={`text-sm font-medium ${stat.changeType === 'increase'
                                                ? 'text-green-600'
                                                : stat.changeType === 'decrease'
                                                    ? 'text-red-600'
                                                    : 'text-gray-600'
                                            }`}
                                    >
                                        {stat.change}
                                    </p>
                                </div>
                                <div className={`${stat.color} p-3 rounded-lg`}>
                                    <stat.icon className="h-6 w-6 text-white" />
                                </div>
                            </div>
                        </Card>
                    </motion.div>
                ))}
            </div>

            {/* Quick Actions */}
            <div>
                <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {quickActions.map((action, index) => (
                        <motion.div
                            key={action.title}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.3 + index * 0.1 }}
                        >
                            <Link href={action.href}>
                                <Card className="p-6 hover:shadow-lg transition-all hover:-translate-y-1 cursor-pointer group">
                                    <div className={`${action.color} w-12 h-12 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                                        <action.icon className="h-6 w-6 text-white" />
                                    </div>
                                    <h3 className="font-semibold text-gray-900 mb-1">
                                        {action.title}
                                    </h3>
                                    <p className="text-sm text-gray-600">{action.description}</p>
                                </Card>
                            </Link>
                        </motion.div>
                    ))}
                </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
                {/* Recent Activity */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 }}
                    className="lg:col-span-2"
                >
                    <Card className="p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold text-gray-900">Recent Activity</h2>
                            <Button variant="ghost" size="sm">
                                View All
                                <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                        </div>
                        <div className="space-y-4">
                            {recentActivity.map((activity, index) => (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.6 + index * 0.1 }}
                                    className="flex items-start gap-4 p-4 rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    <div className="bg-gray-100 p-2 rounded-lg">
                                        <activity.icon className="h-5 w-5 text-gray-600" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-medium text-gray-900 mb-1">
                                            {activity.title}
                                        </p>
                                        <p className="text-sm text-gray-600 mb-1">
                                            {activity.description}
                                        </p>
                                        <div className="flex items-center gap-1 text-xs text-gray-500">
                                            <Clock className="h-3 w-3" />
                                            {activity.time}
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </Card>
                </motion.div>

                {/* Upcoming Schedule */}
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 }}
                >
                    <Card className="p-6">
                        <h2 className="text-xl font-bold text-gray-900 mb-6">
                            Today's Schedule
                        </h2>
                        <div className="space-y-4">
                            <div className="flex gap-3">
                                <div className="flex flex-col items-center">
                                    <div className="w-12 h-12 rounded-lg bg-blue-500 text-white flex flex-col items-center justify-center">
                                        <span className="text-xs font-medium">09:00</span>
                                        <span className="text-xs">AM</span>
                                    </div>
                                    <div className="w-px h-full bg-gray-200 my-2" />
                                </div>
                                <div className="flex-1 pb-6">
                                    <p className="font-medium text-gray-900 mb-1">
                                        Mathematics Class
                                    </p>
                                    <p className="text-sm text-gray-600">Grade 10A • Room 204</p>
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <div className="flex flex-col items-center">
                                    <div className="w-12 h-12 rounded-lg bg-green-500 text-white flex flex-col items-center justify-center">
                                        <span className="text-xs font-medium">11:00</span>
                                        <span className="text-xs">AM</span>
                                    </div>
                                    <div className="w-px h-full bg-gray-200 my-2" />
                                </div>
                                <div className="flex-1 pb-6">
                                    <p className="font-medium text-gray-900 mb-1">
                                        Parent Meeting
                                    </p>
                                    <p className="text-sm text-gray-600">Sarah Johnson • Online</p>
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <div className="flex flex-col items-center">
                                    <div className="w-12 h-12 rounded-lg bg-purple-500 text-white flex flex-col items-center justify-center">
                                        <span className="text-xs font-medium">02:00</span>
                                        <span className="text-xs">PM</span>
                                    </div>
                                </div>
                                <div className="flex-1">
                                    <p className="font-medium text-gray-900 mb-1">
                                        Staff Meeting
                                    </p>
                                    <p className="text-sm text-gray-600">Conference Room</p>
                                </div>
                            </div>
                        </div>

                        <Link href="/dashboard/calendar">
                            <Button variant="outline" className="w-full mt-4">
                                View Full Calendar
                            </Button>
                        </Link>
                    </Card>
                </motion.div>
            </div>
        </div>
    );
}
