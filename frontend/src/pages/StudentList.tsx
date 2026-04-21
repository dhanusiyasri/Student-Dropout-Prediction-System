import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Link } from 'react-router-dom';
import { Search, Plus, Filter, MoreVertical, ExternalLink, X } from 'lucide-react';
import axios from 'axios';

const StudentList = () => {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newStudent, setNewStudent] = useState({
    name: '',
    attendance: 0.8,
    marks: 0.6,
    study_hours: 20,
    failures: 0,
    activity_score: 0.5,
    parent_income: 0,
    other_reasons: ''
  });

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('students')
        .select('*')
        .order('name');

      if (error) throw error;
      setStudents(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { data, error } = await supabase
        .from('students')
        .insert([newStudent])
        .select();

      if (error) throw error;
      setStudents([...students, data[0]]);
      setIsModalOpen(false);
      setNewStudent({
        name: '',
        attendance: 0.8,
        marks: 0.6,
        study_hours: 20,
        failures: 0,
        activity_score: 0.5,
        parent_income: 0,
        other_reasons: ''
      });
    } catch (err) {
      console.error(err);
      alert('Error adding student. Make sure Supabase is configured.');
    }
  };

  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 relative min-h-full">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white mb-1">Student Roster</h2>
          <p className="text-slate-400">Manage records and analyze individual risk profiles.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-xl font-semibold transition-all shadow-lg shadow-indigo-600/20"
        >
          <Plus className="w-5 h-5" />
          Add New Student
        </button>
      </div>

      {/* Search & Filters */}
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
          <input
            type="text"
            placeholder="Search by student name..."
            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-12 pr-4 py-3 text-slate-200 outline-none focus:border-indigo-500 transition-all"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button className="flex items-center gap-2 bg-slate-900 border border-slate-800 px-4 py-3 rounded-xl text-slate-300 hover:bg-slate-800 transition-all">
          <Filter className="w-5 h-5" />
          Filters
        </button>
      </div>

      {/* Table */}
      <div className="bg-slate-900/50 border border-slate-800 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-500">Loading student records...</div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-800/50">
              <tr>
                <th className="px-6 py-4 text-slate-300 font-semibold text-sm">Name</th>
                <th className="px-6 py-4 text-slate-300 font-semibold text-sm text-center">Attendance</th>
                <th className="px-6 py-4 text-slate-300 font-semibold text-sm text-center">Marks</th>
                <th className="px-6 py-4 text-slate-300 font-semibold text-sm text-center">Failures</th>
                <th className="px-6 py-4 text-slate-300 font-semibold text-sm text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filteredStudents.map((student) => (
                <tr key={student.id} className="hover:bg-slate-800/30 transition-all group">
                  <td className="px-6 py-4">
                    <div className="font-medium text-slate-100">{student.name}</div>
                    <div className="text-xs text-slate-500">ID: {student.id.slice(0, 8)}...</div>
                  </td>
                  <td className="px-6 py-4 text-slate-300 text-center font-mono">{Math.round(student.attendance * 100)}%</td>
                  <td className="px-6 py-4 text-slate-300 text-center font-mono">{Math.round(student.marks * 100)}%</td>
                  <td className="px-6 py-4 text-center">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                      student.failures > 0 ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    }`}>
                      {student.failures}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Link
                      to={`/students/${student.id}`}
                      className="inline-flex items-center gap-2 bg-indigo-600/10 text-indigo-400 hover:bg-indigo-600 hover:text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all"
                    >
                      Analyze Risk
                      <ExternalLink className="w-4 h-4" />
                    </Link>
                  </td>
                </tr>
              ))}
              {filteredStudents.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-500 italic">
                    No students matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Add Student Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-800/30">
              <h3 className="text-xl font-bold text-white">Enroll New Student</h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-2 hover:bg-slate-700 rounded-lg text-slate-400 transition-all"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <form onSubmit={handleAddStudent} className="p-8 space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-400 uppercase tracking-wider">Full Name</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. John Doe"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 outline-none focus:border-indigo-500 transition-all"
                  value={newStudent.name}
                  onChange={(e) => setNewStudent({...newStudent, name: e.target.value})}
                />
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-400 uppercase tracking-wider">Attendance (0-1)</label>
                  <input
                    required
                    type="number"
                    step="0.01"
                    min="0"
                    max="1"
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 outline-none focus:border-indigo-500 transition-all"
                    value={newStudent.attendance}
                    onChange={(e) => setNewStudent({...newStudent, attendance: parseFloat(e.target.value)})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-400 uppercase tracking-wider">Marks (0-1)</label>
                  <input
                    required
                    type="number"
                    step="0.01"
                    min="0"
                    max="1"
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 outline-none focus:border-indigo-500 transition-all"
                    value={newStudent.marks}
                    onChange={(e) => setNewStudent({...newStudent, marks: parseFloat(e.target.value)})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-400 uppercase tracking-wider">Study Hours/Week</label>
                  <input
                    required
                    type="number"
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 outline-none focus:border-indigo-500 transition-all"
                    value={newStudent.study_hours}
                    onChange={(e) => setNewStudent({...newStudent, study_hours: parseInt(e.target.value)})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-400 uppercase tracking-wider">Failures</label>
                  <input
                    required
                    type="number"
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 outline-none focus:border-indigo-500 transition-all"
                    value={newStudent.failures}
                    onChange={(e) => setNewStudent({...newStudent, failures: parseInt(e.target.value)})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-400 uppercase tracking-wider">Parent Income ($)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="e.g. 45000"
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 outline-none focus:border-indigo-500 transition-all"
                    value={newStudent.parent_income}
                    onChange={(e) => setNewStudent({...newStudent, parent_income: parseFloat(e.target.value) || 0})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-400 uppercase tracking-wider">Other Major Reasons</label>
                  <select
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 outline-none focus:border-indigo-500 transition-all"
                    value={newStudent.other_reasons}
                    onChange={(e) => setNewStudent({...newStudent, other_reasons: e.target.value})}
                  >
                    <option value="">None / N/A</option>
                    <option value="Health Issues">Health Issues</option>
                    <option value="Family Problems">Family Problems</option>
                    <option value="Bullying">Bullying</option>
                    <option value="Lack of Interest">Lack of Interest</option>
                  </select>
                </div>
              </div>

              <div className="pt-4">
                <button 
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-4 rounded-2xl font-bold transition-all shadow-xl shadow-indigo-600/30"
                >
                  Create Student Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentList;
