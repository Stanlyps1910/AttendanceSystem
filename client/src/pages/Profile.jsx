import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import {
  UserCircle,
  Mail,
  Shield,
  GraduationCap,
  ArrowRight
} from 'lucide-react';

const Profile = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Profile</h1>
        <p className="text-gray-600 mt-1">Your account information</p>
      </div>

      <div className="card">
        <div className="flex items-center gap-6 mb-8">
          <div className="w-24 h-24 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 text-3xl font-bold">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">{user?.name}</h2>
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium mt-2 ${
              user?.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'
            }`}>
              {user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1)}
            </span>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
            <Mail className="text-gray-400" size={20} />
            <div>
              <p className="text-sm text-gray-500">Email Address</p>
              <p className="text-sm font-medium text-gray-900">{user?.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
            <Shield className="text-gray-400" size={20} />
            <div>
              <p className="text-sm text-gray-500">Role</p>
              <p className="text-sm font-medium text-gray-900 capitalize">{user?.role}</p>
            </div>
          </div>

          {user?.assignedClass && (
            <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
              <GraduationCap className="text-gray-400" size={20} />
              <div>
                <p className="text-sm text-gray-500">Assigned Class</p>
                <p className="text-sm font-medium text-gray-900">{user.assignedClass.className}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {user?.role === 'teacher' && user?.assignedClass && (
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <Link
              to="/attendance"
              className="flex items-center justify-between p-4 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors"
            >
              <div className="flex items-center gap-3">
                <GraduationCap className="text-primary-600" size={20} />
                <span className="text-sm font-medium text-primary-900">Mark Attendance</span>
              </div>
              <ArrowRight className="text-primary-600" size={18} />
            </Link>
            <Link
              to="/students"
              className="flex items-center justify-between p-4 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors"
            >
              <div className="flex items-center gap-3">
                <UserCircle className="text-primary-600" size={20} />
                <span className="text-sm font-medium text-primary-900">Manage Students</span>
              </div>
              <ArrowRight className="text-primary-600" size={18} />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
