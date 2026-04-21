import networkx as nx
import pandas as pd
import numpy as np
from db_service import supabase

class GraphService:
    def __init__(self):
        self.G = nx.Graph()
        self._sync_graph()

    def _sync_graph(self):
        # Build the graph in memory for fast recursive analysis
        resp_nodes = supabase.table("students").select("id, name, attendance, marks").execute()
        resp_edges = supabase.table("peer_network").select("*").execute()
        
        for s in resp_nodes.data:
            # Pre-calculate node risk for contagion
            risk = (1 - s["attendance"]) * 0.6 + (1 - (s["marks"]/100)) * 0.4
            self.G.add_node(s["id"], risk=float(risk), name=s["name"])
        
        for e in resp_edges.data:
            if e["student_a_id"] in self.G and e["student_b_id"] in self.G:
                self.G.add_edge(e["student_a_id"], e["student_b_id"], weight=float(e.get("weight", 0.5)))

    def get_peer_analysis(self, student_id: str):
        # If new student is added, resync
        if student_id not in self.G:
            self._sync_graph()
            # If still not in G, return 0
            if student_id not in self.G:
                return {
                    "influence_index": 0.0,
                    "contagion_score": 0.0,
                    "risk_cluster": "Low"
                }

        # 1. Influence Index (Centrality-based)
        # We combine degree and closeness for a robust 'Influence' metric
        deg_cent = nx.degree_centrality(self.G)
        closeness_cent = nx.closeness_centrality(self.G)
        
        # Influence = Normalized composite score
        influence = (deg_cent.get(student_id, 0) + closeness_cent.get(student_id, 0)) / 2
        
        # 2. Contagion Score (Mean neighbor risk)
        neighbors = list(self.G.neighbors(student_id))
        if not neighbors:
            contagion = 0.0
        else:
            neighbor_risks = [self.G.nodes[n].get("risk", 0.1) for n in neighbors]
            contagion = np.mean(neighbor_risks)

        risk_cluster = "Low"
        if contagion > 0.6: risk_cluster = "High"
        elif contagion > 0.3: risk_cluster = "Medium"

        return {
            "influence_index": float(round(influence, 3)),
            "contagion_score": float(round(contagion, 3)),
            "risk_cluster": risk_cluster
        }

    def get_full_graph(self):
        return {
            "nodes": [{"id": n, "risk": self.G.nodes[n].get("risk", 0)} for n in self.G.nodes],
            "links": [{"source": u, "target": v} for u, v in self.G.edges]
        }

graph_service = GraphService()
