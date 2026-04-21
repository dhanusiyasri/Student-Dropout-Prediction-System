import React, { useState, useEffect } from 'react';
import { Activity, Sliders, TrendingDown, TrendingUp, Zap, CheckCircle2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, ReferenceLine } from 'recharts';
import api from '../lib/api';

interface WhatIfSimulationProps {
  studentId: string;
  originalStudent: any;
  originalRisk: number;
}

const WhatIfSimulation: React.FC<WhatIfSimulationProps> = ({ studentId, originalStudent, originalRisk }) => {
  const [simValues, setSimValues] = useState({
    attendance: originalStudent.attendance,
    marks: originalStudent.marks,
    study_hours: originalStudent.study_hours,
    failures: originalStudent.failures,
    activity_score: originalStudent.activity_score
  });
  
  const [simResult, setSimResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Debounce API calls
  useEffect(() => {
    const timer = setTimeout(() => {
      runSimulation();
    }, 500);
    return () => clearTimeout(timer);
  }, [simValues]);

  const runSimulation = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.post('/simulate-risk', {
        student_id: studentId,
        modified_features: simValues
      });
      setSimResult(res.data);
    } catch (err: any) {
      console.error(err);
      setError("Failed to run simulation.");
    } finally {
      setLoading(false);
    }
  };

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>, feature: string, isFloat: boolean = false) => {
    const val = isFloat ? parseFloat(e.target.value) : parseInt(e.target.value, 10);
    setSimValues(prev => ({ ...prev, [feature]: val }));
  };

  const currentRisk = simResult ? simResult.new_risk : originalRisk;
  const isImproved = simResult && simResult.change < 0;

  const chartData = [
    { name: 'Original', risk: Math.round(originalRisk * 100) },
    { name: 'Simulated', risk: Math.round(currentRisk * 100) }
  ];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-[3rem] p-10 mt-10 shadow-2xl relative overflow-hidden">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h3 className="text-2xl font-black text-white flex items-center gap-3 uppercase tracking-tight">
            <Sliders className="w-6 h-6 text-indigo-400" />
            What-If Simulation Engine
          </h3>
          <p className="text-slate-500 text-sm font-medium mt-1">Adjust variables to predict dropout probability changes instantly.</p>
        </div>
        {loading && <Activity className="w-6 h-6 text-indigo-500 animate-spin" />}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Sliders */}
        <div className="space-y-6">
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold text-slate-400 uppercase tracking-widest">
              <span>Attendance ({Math.round(simValues.attendance * 100)}%)</span>
            </div>
            <input 
              type="range" min="0" max="1" step="0.01" 
              value={simValues.attendance} 
              onChange={(e) => handleSliderChange(e, 'attendance', true)}
              className="w-full accent-indigo-500"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold text-slate-400 uppercase tracking-widest">
              <span>GPA / Marks ({Math.round(simValues.marks * 100)}%)</span>
            </div>
            <input 
              type="range" min="0" max="1" step="0.01" 
              value={simValues.marks} 
              onChange={(e) => handleSliderChange(e, 'marks', true)}
              className="w-full accent-indigo-500"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold text-slate-400 uppercase tracking-widest">
              <span>Study Hours ({simValues.study_hours} hrs)</span>
            </div>
            <input 
              type="range" min="0" max="20" step="1" 
              value={simValues.study_hours} 
              onChange={(e) => handleSliderChange(e, 'study_hours', false)}
              className="w-full accent-indigo-500"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold text-slate-400 uppercase tracking-widest">
              <span>Failures ({simValues.failures})</span>
            </div>
            <input 
              type="range" min="0" max="5" step="1" 
              value={simValues.failures} 
              onChange={(e) => handleSliderChange(e, 'failures', false)}
              className="w-full accent-indigo-500"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold text-slate-400 uppercase tracking-widest">
              <span>Activity Score ({Math.round(simValues.activity_score)})</span>
            </div>
            <input 
              type="range" min="0" max="100" step="1" 
              value={simValues.activity_score} 
              onChange={(e) => handleSliderChange(e, 'activity_score', true)}
              className="w-full accent-indigo-500"
            />
          </div>

          <button 
            onClick={() => setSimValues({
              attendance: originalStudent.attendance,
              marks: originalStudent.marks,
              study_hours: originalStudent.study_hours,
              failures: originalStudent.failures,
              activity_score: originalStudent.activity_score
            })}
            className="text-xs font-bold text-indigo-400 hover:text-indigo-300 uppercase tracking-widest mt-4 flex items-center gap-2"
          >
            Reset to Original Values
          </button>
          
          {error && <p className="text-rose-500 text-sm font-bold mt-2">{error}</p>}
        </div>

        {/* Output & Visuals */}
        <div className="space-y-8 relative">
          <div className="grid grid-cols-2 gap-4">
             <div className="bg-slate-950 p-6 rounded-3xl border border-slate-800 text-center shadow-lg">
                <p className="text-slate-600 text-[10px] font-black uppercase mb-2 tracking-widest">Simulated Risk</p>
                <p className="text-4xl font-black text-white">{Math.round(currentRisk * 100)}%</p>
                {simResult && (
                  <div className={`mt-2 text-sm font-bold flex items-center justify-center gap-1 ${isImproved ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {isImproved ? <TrendingDown className="w-4 h-4"/> : <TrendingUp className="w-4 h-4"/>}
                    {Math.abs(Math.round(simResult.change * 100))}% {isImproved ? 'Decrease' : 'Increase'}
                  </div>
                )}
             </div>
             
             {simResult?.top_impact_feature && simResult.top_impact_feature !== 'None' && (
               <div className="bg-indigo-600/10 p-6 rounded-3xl border border-indigo-500/20 text-center flex flex-col items-center justify-center shadow-lg">
                 <Zap className="w-6 h-6 text-amber-400 mb-2" />
                 <p className="text-indigo-400 text-[10px] font-black uppercase mb-1 tracking-widest">Top Impact</p>
                 <p className="text-lg font-black text-white">{simResult.top_impact_feature}</p>
               </div>
             )}
          </div>

          <div className="h-48 w-full bg-slate-950/50 rounded-3xl border border-slate-800 p-4">
             <ResponsiveContainer width="100%" height="100%">
               <BarChart data={chartData} margin={{ top: 20, right: 30, left: -20, bottom: 0 }}>
                 <XAxis dataKey="name" stroke="#475569" fontSize={10} tickLine={false} axisLine={false} />
                 <YAxis stroke="#475569" fontSize={10} tickLine={false} axisLine={false} domain={[0, 100]} />
                 <Tooltip 
                   cursor={{fill: 'rgba(255,255,255,0.02)'}}
                   contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '1rem', color: '#fff', fontSize: '12px', fontWeight: 'bold' }} 
                 />
                 <ReferenceLine y={70} stroke="#f43f5e" strokeDasharray="3 3" />
                 <ReferenceLine y={40} stroke="#f59e0b" strokeDasharray="3 3" />
                 <Bar dataKey="risk" radius={[8, 8, 0, 0]} maxBarSize={60}>
                    {chartData.map((_entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === 0 ? '#4f46e5' : (isImproved ? '#10b981' : '#f43f5e')} />
                    ))}
                 </Bar>
               </BarChart>
             </ResponsiveContainer>
          </div>

          {simResult?.optimization_suggestion && (
            <div className={`p-4 rounded-2xl flex gap-3 items-start border ${isImproved ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-indigo-500/10 border-indigo-500/20'}`}>
              <CheckCircle2 className={`w-5 h-5 shrink-0 mt-0.5 ${isImproved ? 'text-emerald-500' : 'text-indigo-400'}`} />
              <div>
                <h4 className={`text-xs font-black uppercase tracking-widest mb-1 ${isImproved ? 'text-emerald-500' : 'text-indigo-400'}`}>Auto-Optimize Insights</h4>
                <p className="text-slate-300 text-sm font-medium">{simResult.optimization_suggestion}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WhatIfSimulation;
