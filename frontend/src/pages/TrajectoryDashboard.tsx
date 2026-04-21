import { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, AreaChart, Area } from 'recharts';
import { supabase } from '../lib/supabase';
import axios from 'axios';
import { TrendingUp, AlertCircle, Clock } from 'lucide-react';

const TrajectoryDashboard = () => {
  const [students, setStudents] = useState<any[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<string>('');
  const [trajectory, setTrajectory] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    const { data } = await supabase.from('students').select('id, name').limit(10);
    setStudents(data || []);
    if (data?.length) setSelectedStudent(data[0].id);
  };

  useEffect(() => {
    if (selectedStudent) fetchTrajectory();
  }, [selectedStudent]);

  const fetchTrajectory = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`http://localhost:8000/predict/trajectory/${selectedStudent}`);
      
      // Combine history and forecast into chart data
      const chartData = res.data.weeks.map((w: number, i: number) => {
        const isForecast = i >= res.data.history.length;
        return {
          week: `Week ${w}`,
          risk: isForecast ? res.data.forecast[i - res.data.history.length] : res.data.history[i],
          type: isForecast ? 'Forecast' : 'History'
        };
      });
      
      setTrajectory(chartData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h2 className="text-3xl font-bold text-white mb-2">Predictive Risk Trajectories</h2>
        <p className="text-slate-400">Forecasting student dropout risk sequences using PyTorch LSTM models.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar: Student Selector */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-6 h-fit">
          <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4">Select Student</h3>
          <div className="space-y-2">
            {students.map(s => (
              <button
                key={s.id}
                onClick={() => setSelectedStudent(s.id)}
                className={`w-full text-left px-4 py-3 rounded-xl transition-all ${
                  selectedStudent === s.id 
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                {s.name}
              </button>
            ))}
          </div>
        </div>

        {/* Main: Trajectory Chart */}
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-slate-900/50 border border-slate-800 p-8 rounded-3xl">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <Clock className="w-6 h-6 text-indigo-400" />
                Dropout Risk Projection (LSTM-Based)
              </h3>
              {loading && <span className="text-indigo-400 animate-pulse text-sm">Computing sequence...</span>}
            </div>

            <div className="h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trajectory || []}>
                  <defs>
                    <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis dataKey="week" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} domain={[0, 1]} tickFormatter={(v) => `${(v*100).toFixed(0)}%`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                    itemStyle={{ color: '#f8fafc' }}
                  />
                  <Legend />
                  <Area 
                    type="monotone" 
                    dataKey="risk" 
                    stroke="#6366f1" 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill="url(#colorRisk)" 
                    name="Dropout Probability"
                    animationDuration={1500}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Logic Explanation */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 bg-indigo-600/10 border border-indigo-600/20 rounded-2xl">
              <h4 className="font-bold text-indigo-400 mb-2 flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Sequence Analysis
              </h4>
              <p className="text-sm text-slate-300">
                The LSTM model analyzes the last 12 weeks of historical data to identify temporal clusters and patterns that indicative of impending disengagement.
              </p>
            </div>
            <div className="p-6 bg-emerald-600/10 border border-emerald-600/20 rounded-2xl">
              <h4 className="font-bold text-emerald-400 mb-2 flex items-center gap-2">
                <AlertCircle className="w-5 h-5" />
                Early Warning
              </h4>
              <p className="text-sm text-slate-300">
                A sharp upward trajectory in the forecast weeks suggests a critical threshold is being approached, requiring immediate intervention.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrajectoryDashboard;
