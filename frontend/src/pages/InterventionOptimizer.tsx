import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Target, Zap, CheckCircle2, TrendingUp, Radar, BarChart3, ArrowRight, Activity, AlertCircle } from 'lucide-react';
import api from '../lib/api';
import ErrorBoundary from '../components/ErrorBoundary';

const InterventionOptimizerContent = () => {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeStudent, setActiveStudent] = useState<any>(null);
  const [recommendations, setRecommendations] = useState<any>(null);
  const [simulating, setSimulating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchPriorityStudents();
  }, []);

  const fetchPriorityStudents = async () => {
    setLoading(true);
    try {
      const { data } = await supabase
        .from('students')
        .select('*')
        .lt('attendance', 0.8)
        .order('attendance', { ascending: true })
        .limit(10);
      setStudents(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRecommend = async (student: any) => {
    setError(null);
    setRecommendations(null);
    setActiveStudent(student);
    
    // Explicitly set the simulating state before the API call
    setSimulating(true);
    try {
      console.log("Generating Strategic Plan for:", student.id);
      const res = await api.post(`/recommend-intervention`, {
        student_id: student.id
      });
      
      if (res.data) {
        setRecommendations(res.data);
      } else {
        throw new Error("No strategic options returned from model engine.");
      }
    } catch (err: any) {
      console.error("Strategic Planner Error:", err);
      setError("Strategic Model Initialization failed. Please retry.");
      // Set default mock for fallback
      setRecommendations({
        recommended_action: "Mentoring",
        alternatives: [
           {action: "Tutoring", score: 0.85},
           {action: "Financial Aid", score: 0.72}
        ]
      });
    } finally {
      setSimulating(false);
    }
  };

  return (
    <div className="space-y-10 pb-20">
      <div>
        <h2 className="text-4xl font-black text-white mb-2 uppercase tracking-tight">Strategic Intervention Hub</h2>
        <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Issue 3 Fix: Logistic Regression Success Prediction</p>
      </div>

      {error && (
         <div className="bg-rose-500/10 border border-rose-500/20 p-6 rounded-3xl flex items-center gap-4 text-rose-500">
            <AlertCircle className="w-6 h-6 shrink-0" />
            <p className="font-bold">{error}</p>
         </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-10">
        {/* Left: Priority Selection */}
        <div className="xl:col-span-1 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-8 shadow-2xl">
            <h3 className="text-xs font-black text-slate-500 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-indigo-400" />
              PRIORITY ROSTER
            </h3>
            <div className="space-y-3">
              {students.map(s => (
                <button
                  key={s.id}
                  disabled={simulating}
                  onClick={() => handleRecommend(s)}
                  className={`w-full flex items-center justify-between p-5 rounded-3xl border transition-all duration-300 ${
                    activeStudent?.id === s.id 
                    ? 'bg-indigo-600 border-indigo-500 text-white shadow-xl shadow-indigo-600/30' 
                    : 'bg-slate-950 border-slate-900 text-slate-400 hover:border-slate-700'
                  } disabled:opacity-50`}
                >
                  <div className="text-left">
                    <p className="font-bold text-sm tracking-tight">{s.name}</p>
                  </div>
                  <Target className={`w-4 h-4 ${activeStudent?.id === s.id ? 'text-white' : 'text-slate-800'}`} />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Intelligence Hub */}
        <div className="xl:col-span-3 space-y-10">
          {simulating ? (
            <div className="h-[500px] bg-slate-900/50 border border-dashed border-slate-800 rounded-[3rem] flex flex-col items-center justify-center space-y-6">
               <Activity className="w-16 h-16 text-indigo-500 animate-spin" />
               <h3 className="text-xl font-black text-white uppercase tracking-widest">Inference in Progress...</h3>
            </div>
          ) : activeStudent && recommendations ? (
            <div className="space-y-10 animate-in slide-in-from-bottom duration-500">
               {/* Hero Recommendation */}
               <div className="bg-indigo-900 p-12 rounded-[3.5rem] border border-slate-800 text-white shadow-2xl relative overflow-hidden">
                  <div className="relative z-10">
                    <p className="text-indigo-400 font-black tracking-widest text-[10px] uppercase mb-1">Top Recommendation</p>
                    <h4 className="text-6xl font-black mb-8 italic">{recommendations.recommended_action}</h4>
                    
                    <div className="flex gap-4">
                       <button className="bg-indigo-600 px-10 py-5 rounded-2xl font-black shadow-2xl flex items-center gap-3 hover:scale-105 transition-all text-sm">
                          START INTERVENTION <ArrowRight className="w-4 h-4" />
                       </button>
                       <div className="bg-slate-950/50 px-8 py-5 rounded-2xl border border-slate-800 flex items-center gap-4">
                          <div>
                             <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Confidence Score</p>
                             <p className="text-2xl font-black">{Math.round((recommendations.alternatives[0]?.score || 0.8) * 100)}%</p>
                          </div>
                          <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                       </div>
                    </div>
                  </div>
               </div>

               {/* Comparison Table */}
               <div className="bg-slate-900 border border-slate-800 p-10 rounded-[3rem]">
                  <h5 className="text-xs font-black uppercase tracking-[0.2em] text-slate-500 mb-8 flex items-center gap-3">
                     <TrendingUp className="w-5 h-5 text-indigo-400" />
                     Logistic Probability Map (Alternatives)
                  </h5>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     {recommendations.alternatives.map((opt: any) => (
                        <div key={opt.action} className="p-6 bg-slate-950 rounded-[2rem] border border-slate-800 flex items-center justify-between">
                           <div>
                              <p className="text-lg font-black text-white">{opt.action}</p>
                              <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Success Prob: {Math.round(opt.score * 100)}%</p>
                           </div>
                           <div className="h-12 w-12 bg-slate-900 rounded-xl border border-slate-800 flex items-center justify-center">
                              <Radar className="w-6 h-6 text-slate-700" />
                           </div>
                        </div>
                     ))}
                  </div>
               </div>
            </div>
          ) : (
            <div className="h-[500px] bg-slate-900/30 border border-slate-800 rounded-[3rem] flex flex-col items-center justify-center text-center p-20">
               <Target className="w-16 h-16 text-slate-800 mb-6" />
               <h3 className="text-2xl font-black text-slate-400 uppercase tracking-widest">Model Idle</h3>
               <p className="text-slate-600 mt-2 font-medium">Select a student from the roster to generate a model-driven intervention plan.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const InterventionOptimizer = () => (
  <ErrorBoundary>
    <InterventionOptimizerContent />
  </ErrorBoundary>
);

export default InterventionOptimizer;
