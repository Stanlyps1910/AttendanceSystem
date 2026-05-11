import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import {
  Loader2,
  Search,
  Download,
  FileSpreadsheet,
  Calendar,
  GraduationCap,
  UserCheck,
  XCircle,
  Clock,
  ArrowDown
} from 'lucide-react';

const Reports = () => {
  const { user } = useAuth();
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedStudent, setSelectedStudent] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [attendanceData, setAttendanceData] = useState([]);
  const [studentReport, setStudentReport] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchClasses();
    fetchStudents();
  }, []);

  const fetchClasses = async () => {
    try {
      const res = await axios.get('/api/classes');
      setClasses(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchStudents = async () => {
    try {
      const res = await axios.get('/api/students');
      setStudents(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchAttendance = async () => {
    setLoading(true);
    try {
      const params = {};
      if (selectedClass) params.classId = selectedClass;
      if (startDate && endDate) {
        params.startDate = startDate;
        params.endDate = endDate;
      }

      const res = await axios.get('/api/attendance', { params });
      setAttendanceData(res.data);
      setStudentReport(null);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStudentReport = async () => {
    if (!selectedStudent) return;
    setLoading(true);
    try {
      const res = await axios.get(`/api/attendance/report/${selectedStudent}`);
      setStudentReport(res.data);
      setAttendanceData([]);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const exportToCSV = () => {
    if (attendanceData.length === 0) return;

    let csv = 'Date,Class,Student,Status\n';
    attendanceData.forEach(record => {
      record.records.forEach(r => {
        csv += `${new Date(record.date).toLocaleDateString()},${record.class?.className},${r.student?.name},${r.status}\n`;
      });
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance-report-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Present': return <UserCheck size={16} className="text-green-600" />;
      case 'Absent': return <XCircle size={16} className="text-red-600" />;
      case 'Late': return <Clock size={16} className="text-yellow-600" />;
      default: return null;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Attendance Reports</h1>
        <p className="text-gray-600 mt-1">View and export attendance records</p>
      </div>

      <div className="card space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Class</label>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="select"
            >
              <option value="">All Classes</option>
              {classes.map((c) => (
                <option key={c._id} value={c._id}>{c.className}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Student</label>
            <select
              value={selectedStudent}
              onChange={(e) => setSelectedStudent(e.target.value)}
              className="select"
            >
              <option value="">All Students</option>
              {students.map((s) => (
                <option key={s._id} value={s._id}>{s.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="input"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="input"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={fetchAttendance}
            className="btn-primary flex items-center gap-2"
          >
            <Search size={18} />
            Generate Report
          </button>
          {selectedStudent && (
            <button
              onClick={fetchStudentReport}
              className="btn-secondary flex items-center gap-2"
            >
              <GraduationCap size={18} />
              Student Report
            </button>
          )}
          {attendanceData.length > 0 && (
            <button
              onClick={exportToCSV}
              className="btn-secondary flex items-center gap-2"
            >
              <FileSpreadsheet size={18} />
              Export CSV
            </button>
          )}
        </div>
      </div>

      {loading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="animate-spin text-primary-600" size={32} />
        </div>
      )}

      {studentReport && !loading && (
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Student Attendance Report</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
            <div className="bg-primary-50 p-4 rounded-lg text-center">
              <p className="text-2xl font-bold text-primary-700">{studentReport.total}</p>
              <p className="text-sm text-primary-600">Total Days</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg text-center">
              <p className="text-2xl font-bold text-green-700">{studentReport.present}</p>
              <p className="text-sm text-green-600">Present</p>
            </div>
            <div className="bg-red-50 p-4 rounded-lg text-center">
              <p className="text-2xl font-bold text-red-700">{studentReport.absent}</p>
              <p className="text-sm text-red-600">Absent</p>
            </div>
            <div className="bg-blue-50 p-4 rounded-lg text-center">
              <p className="text-2xl font-bold text-blue-700">{studentReport.percentage}%</p>
              <p className="text-sm text-blue-600">Attendance %</p>
            </div>
          </div>

          {studentReport.records.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Date</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Class</th>
                    <th className="text-center py-3 px-4 text-sm font-medium text-gray-600">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {studentReport.records.map((record, index) => (
                    <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4 text-sm text-gray-900">
                        {new Date(record.date).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-600">{record.className}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-center gap-1">
                          {getStatusIcon(record.status)}
                          <span className="text-sm">{record.status}</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">No attendance records found</p>
          )}
        </div>
      )}

      {attendanceData.length > 0 && !loading && !studentReport && (
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Attendance Records</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Date</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Class</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Student</th>
                  <th className="text-center py-3 px-4 text-sm font-medium text-gray-600">Status</th>
                </tr>
              </thead>
              <tbody>
                {attendanceData.flatMap(record =>
                  record.records.map((r, idx) => (
                    <tr key={`${record._id}-${idx}`} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4 text-sm text-gray-900">
                        {new Date(record.date).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-600">
                        {record.class?.className}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-900">{r.student?.name}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-center gap-1">
                          {getStatusIcon(r.status)}
                          <span className="text-sm">{r.status}</span>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {!loading && attendanceData.length === 0 && !studentReport && (
        <div className="card text-center py-12">
          <Calendar className="mx-auto text-gray-300 mb-4" size={48} />
          <p className="text-gray-500">Generate a report to view attendance data</p>
        </div>
      )}
    </div>
  );
};

export default Reports;
