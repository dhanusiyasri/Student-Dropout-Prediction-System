import { useEffect, useState } from 'react';
import axios from 'axios';
import { Bell, ShieldAlert, CheckCircle, Clock, Trash2, Zap } from 'lucide-react';

const AlertsPanel = () => {
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAlerts();
    // Poll for new alerts every 30 seconds
    const interval = setInterval(fetchAlerts, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchAlerts = async () => {
    try {
      const res = await axios.get('http://localhost:8000/alerts');
      setAlerts(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const triggerWorkflow = async () => {
    setLoading(true);
    try {
      await axios.post('http://localhost:8000/trigger-workflow');
      alert('Alert Audit Workflow Started in Background.');
      setTimeout(fetchAlerts, 3000); // Check again after a few seconds
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">Security & Risk Alerts</h2>
          <p className="text-slate-400">Automated monitoring of critical student risk thresholds.</p>
        </div>
        <button 
          onClick={triggerWorkflow}
          disabled={loading}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-2xl font-bold transition-all shadow-lg shadow-indigo-600/30 disabled:opacity-50"
        >
          <Zap className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          Run Risk Audit
        </button>
      </div>

      <div className="space-y-4">
        {alerts.length === 0 ? (
          <div className="bg-slate-900/50 border border-slate-800 border-dashed p-12 rounded-[2rem] text-center text-slate-500 italic">
            No critical alerts detected in the current cycle.
          </div>
        ) : (
          alerts.map((alert) => (
            <div 
              key={alert.id}
              className={`p-6 rounded-[2rem] border flex items-start gap-5 transition-all hover:scale-[1.01] ${
                alert.risk_level === 'High' 
                ? 'bg-red-500/5 border-red-500/20' 
                : 'bg-slate-900 border-slate-800'
              }`}
            >
              <div className={`p-4 rounded-2xl ${
                alert.risk_level === 'High' ? 'bg-red-500/10 text-red-500' : 'bg-slate-800 text-slate-400'
              }`}>
                <ShieldAlert className="w-6 h-6" />
              </div>
              
              <div className="flex-1 space-y-1">
                <div className="flex justify-between items-start">
                  <h4 className="font-bold text-white text-lg">Critical Risk Trigger</h4>
                  <span className="text-xs font-mono text-slate-500 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {new Date(alert.created_at).toLocaleTimeString()}
                  </span>
                </div>
                <p className="text-slate-400 leading-relaxed">{alert.message}</p>
                
                <div className="pt-4 flex items-center gap-4">
                  <span className="text-[10px] font-black uppercase tracking-widest text-indigo-400 bg-indigo-500/10 px-2 py-1 rounded">
                    Channel: {alert.channel}
                  </span>
                  {alert.is_sent && (
                    <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" />
                      Dispatch Successful
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AlertsPanel;
