import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  Users,
  GraduationCap,
  UserCheck,
  Percent,
  Loader2,
  ArrowRight
} from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await axios.get('/api/attendance/stats');
      setStats(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Total Students',
      value: stats?.totalStudents || 0,
      icon: Users,
      color: 'bg-blue-50 text-blue-600',
      link: '/students'
    },
    {
      title: 'Total Teachers',
      value: stats?.totalTeachers || 0,
      icon: GraduationCap,
      color: 'bg-purple-50 text-purple-600',
      link: user?.role === 'admin' ? '/teachers' : '/profile'
    },
    {
      title: 'Total Classes',
      value: stats?.totalClasses || 0,
      icon: UserCheck,
      color: 'bg-green-50 text-green-600',
      link: '/classes'
    },
    {
      title: "Today's Attendance",
      value: `${stats?.todayAttendancePercent || 0}%`,
      icon: Percent,
      color: 'bg-orange-50 text-orange-600',
      link: '/attendance'
    }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="animate-spin text-primary-600" size={32} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">Welcome back, {user?.name}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.title}
              to={card.link}
              className="card hover:shadow-md transition-shadow group"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-gray-600">{card.title}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-2">{card.value}</p>
                </div>
                <div className={`p-3 rounded-lg ${card.color}`}>
                  <Icon size={24} />
                </div>
              </div>
              <div className="flex items-center gap-1 mt-4 text-sm text-primary-600 group-hover:gap-2 transition-all">
                <span>View details</span>
                <ArrowRight size={16} />
              </div>
            </Link>
          );
        })}
      </div>

      {user?.role === 'admin' && stats?.classStats && (
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Class-wise Attendance Today</h2>
          {stats.classStats.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Class</th>
                    <th className="text-center py-3 px-4 text-sm font-medium text-gray-600">Students</th>
                    <th className="text-center py-3 px-4 text-sm font-medium text-gray-600">Present Today</th>
                    <th className="text-center py-3 px-4 text-sm font-medium text-gray-600">Percentage</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.classStats.map((cls) => (
                    <tr key={cls.classId} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4 text-sm text-gray-900">{cls.className}</td>
                      <td className="py-3 px-4 text-sm text-gray-600 text-center">{cls.totalStudents}</td>
                      <td className="py-3 px-4 text-sm text-gray-600 text-center">{cls.presentToday}</td>
                      <td className="py-3 px-4 text-center">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          cls.percentage >= 80 ? 'bg-green-100 text-green-800' :
                          cls.percentage >= 50 ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {cls.percentage}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">No classes found</p>
          )}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
