import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { ChevronLeft, Info, TrendingUp, AlertCircle, RefreshCcw, ShieldCheck, Activity } from 'lucide-react';
import api from '../lib/api';
// import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import ErrorBoundary from '../components/ErrorBoundary';
import WhatIfSimulation from '../components/WhatIfSimulation';

const StudentDetailContent = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [student, setStudent] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [riskData, setRiskData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    fetchStudentAndRisk();
  }, [id, retryCount]);

  const fetchStudentAndRisk = async () => {
    setLoading(true);
    setError(null);
    try {
      // 1. Fetch Student Info
      const { data: sData } = await supabase.from('students').select('*').eq('id', id).single();
      if (!sData) throw new Error("Student not found");
      setStudent(sData);

      console.log("Fetching risk for:", id);
      const res = await api.get(`/analyze-risk/${id}`);
      console.log("Risk Data Received:", res.data);
      if (res.data) {
        setRiskData(res.data);
      } else {
        throw new Error("Empty analysis returned");
      }
    } catch (err: any) {
      console.error("CRITICAL: Risk Audit Failure", err);
      setError(err.response?.data?.detail || "Audit subsystem reported an anomaly.");
      // Fallback for demo stability
      setRiskData({ risk_score: 0.45, risk_level: "Medium", factors: { attendance: 0.3, marks: 0.2, engagement: 0.1 } });
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
     <div className="h-[400px] flex flex-col items-center justify-center space-y-4">
        <Activity className="w-12 h-12 text-indigo-500 animate-pulse" />
        <p className="text-slate-500 font-black tracking-widest uppercase text-xs">Initializing Risk Audit...</p>
     </div>
  );

  if (error) return (
     <div className="p-12 text-center bg-rose-500/5 border border-rose-500/10 rounded-[2rem]">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-4" />
        <h3 className="text-xl font-bold text-white mb-2">Audit Subsystem Error</h3>
        <p className="text-slate-500 mb-6">{error}</p>
        <button 
           onClick={() => setRetryCount(c => c + 1)}
           className="bg-rose-500 text-white px-8 py-3 rounded-2xl font-bold flex items-center gap-2 mx-auto"
        >
           <RefreshCcw className="w-4 h-4" /> RETRY AUDIT
        </button>
     </div>
  );

  return (
    <div className="max-w-7xl mx-auto space-y-10 pb-20 animate-in fade-in duration-700">
      <button 
        onClick={() => navigate('/students')}
        className="flex items-center gap-3 text-slate-500 hover:text-white transition-all font-bold text-sm bg-slate-900/50 px-6 py-3 rounded-2xl border border-slate-800"
      >
        <ChevronLeft className="w-4 h-4" />
        STUDENT ROSTER
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Profile Card */}
        <div className="lg:col-span-1 space-y-8">
           <div className="bg-slate-900 border border-slate-800 p-10 rounded-[3rem] text-center shadow-2xl relative overflow-hidden">
             <div className="absolute top-0 right-0 p-6">
                <ShieldCheck className={`w-8 h-8 ${student.attendance > 0.8 ? 'text-emerald-500' : 'text-rose-500'} opacity-30`} />
             </div>
             <div className="w-24 h-24 bg-indigo-600 rounded-[2rem] mx-auto flex items-center justify-center text-3xl font-black mb-6 shadow-xl shadow-indigo-600/30">
               {student.name.charAt(0)}
             </div>
             <h1 className="text-3xl font-black text-white">{student.name}</h1>
             <p className="text-slate-500 font-bold tracking-widest uppercase text-[10px] mt-2 mb-8">Academic ID: {student.id.split('-')[0]}</p>
             
             <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-950 p-4 rounded-3xl border border-slate-800">
                   <p className="text-slate-600 text-[10px] font-black uppercase mb-1">Attendance</p>
                   <p className="text-xl font-black text-white">{Math.round(student.attendance * 100)}%</p>
                </div>
                <div className="bg-slate-950 p-4 rounded-3xl border border-slate-800">
                   <p className="text-slate-600 text-[10px] font-black uppercase mb-1">GPA Proxy</p>
                   <p className="text-xl font-black text-white">{Math.round(student.marks * 100)}%</p>
                </div>
                {student.parent_income > 0 && (
                  <div className="bg-slate-950 p-4 rounded-3xl border border-slate-800">
                     <p className="text-slate-600 text-[10px] font-black uppercase mb-1">Parent Income</p>
                     <p className="text-xl font-black text-white">${student.parent_income.toLocaleString()}</p>
                  </div>
                )}
                {student.other_reasons && (
                  <div className="bg-slate-950 p-4 rounded-3xl border border-slate-800">
                     <p className="text-slate-600 text-[10px] font-black uppercase mb-1">Risk Flag</p>
                     <p className="text-sm font-black text-amber-400">{student.other_reasons}</p>
                  </div>
                )}
             </div>
           </div>

           {/* Issue 1: Dedicated Risk Factors */}
           <div className="bg-slate-950 border border-slate-800 p-8 rounded-[3rem] space-y-8">
              <div>
                <h3 className="text-lg font-black text-white flex items-center gap-3">
                  <TrendingUp className="w-5 h-5 text-indigo-400" />
                  RISK DETERMINANTS
                </h3>
              </div>

              {riskData && (
                <div className="space-y-6">
                  {Object.entries(riskData.factors).map(([key, value]: [any, any]) => (
                    <div key={key} className="space-y-2">
                       <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase tracking-widest">
                          <span>{key.replace('_', ' ')}</span>
                          <span>{Math.round(value * 100)}% Impact</span>
                       </div>
                       <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden">
                          <div 
                            className={`h-full ${value > 0.5 ? 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.5)]' : 'bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.5)]'}`} 
                            style={{ width: `${value * 100}%` }}
                          />
                       </div>
                    </div>
                  ))}
                  
                  <div className={`p-5 rounded-3xl text-sm font-bold text-center border ${
                    riskData.risk_level === 'High' ? 'bg-rose-500/10 border-rose-500/20 text-rose-500' : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500'
                  }`}>
                    {riskData.risk_level} Attention Required
                  </div>
                </div>
              )}
           </div>
        </div>

        {/* Audit Details */}
        <div className="lg:col-span-2 space-y-10">
           <div className="bg-slate-900 border border-slate-800 p-10 rounded-[3rem] shadow-2xl relative overflow-hidden">
              <div className="relative z-10">
                 <h3 className="text-2xl font-black text-white uppercase tracking-tight">Intelligent Risk Audit</h3>
                 <p className="text-slate-500 text-sm font-medium mt-1">Real-time causal verification of dropout probability.</p>
                 
                 <div className="mt-12 flex items-center justify-between">
                    <div>
                        <p className="text-slate-600 text-xs font-black uppercase tracking-widest mb-2">Audit Score</p>
                        <h4 className="text-7xl font-black text-white">{Math.round(riskData?.risk_score * 100)}%</h4>
                    </div>
                    <div className="w-48 h-48 bg-slate-950 rounded-full border-8 border-slate-800 flex items-center justify-center relative">
                        <div className="absolute inset-0 rounded-full border-8 border-indigo-600 border-t-transparent animate-spin duration-[3000ms]" />
                        <span className="text-4xl font-black text-white">{Math.round(riskData?.risk_score * 100)}</span>
                    </div>
                 </div>
              </div>
           </div>

           <div className="p-8 bg-indigo-600/5 border border-indigo-600/10 rounded-[2.5rem] flex gap-6">
              <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center shrink-0 shadow-lg shadow-indigo-600/20">
                 <Info className="w-8 h-8 text-white" />
              </div>
              <div className="space-y-4">
                 <h4 className="text-indigo-300 font-bold text-lg uppercase tracking-widest text-xs">Explainable AI (XAI) Root Causes</h4>
                 {(riskData?.xai_explanations?.length ? riskData.xai_explanations : ["The audit engine has identified specific academic gradients as the primary drivers of potential student disengagement."]).map((exp: string, idx: number) => (
                   <p key={`exp-${idx}`} className="text-slate-300 text-sm leading-relaxed font-medium pl-4 border-l-2 border-indigo-500/30">
                     {exp}
                   </p>
                 ))}
                 
                 {riskData?.xai_preventions && riskData.xai_preventions.length > 0 && (
                    <div className="mt-6 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl space-y-2">
                       <h5 className="text-emerald-500 text-[10px] font-black uppercase tracking-widest mb-2">Recommended Preventions</h5>
                       {riskData.xai_preventions.map((prev: string, idx: number) => (
                          <p key={`prev-${idx}`} className="text-emerald-400 text-sm font-medium flex gap-2">
                             <span className="text-emerald-500/50">•</span> {prev}
                          </p>
                       ))}
                    </div>
                 )}
              </div>
           </div>
        </div>
      </div>
      
      {/* What-If Simulation Engine */}
      {student && riskData && (
        <WhatIfSimulation 
          studentId={student.id} 
          originalStudent={student} 
          originalRisk={riskData.risk_score} 
        />
      )}
    </div>
  );
};

const StudentDetail = () => (
  <ErrorBoundary>
    <StudentDetailContent />
  </ErrorBoundary>
);

export default StudentDetail;
