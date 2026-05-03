import json
from pathlib import Path
import networkx as nx
from collections import Counter
from graphify.build import build_from_json
from graphify.cluster import cluster, score_all
from graphify.export import to_html

# 1. Load Data
extract_path = Path('graphify-out/.graphify_extract.json')
extract = json.loads(extract_path.read_text(encoding='utf-8'))
G = build_from_json(extract)
communities = cluster(G)

# 2. Build Aggregated Community Graph
print(f"Building aggregated view for {G.number_of_nodes()} nodes...")
node_to_community = {nid: cid for cid, members in communities.items() for nid in members}
meta = nx.Graph()

# Add community nodes
labels = {cid: f"Community {cid}" for cid in communities}
for cid in communities:
    meta.add_node(str(cid), label=labels[cid])

# Add cross-community edges
edge_counts = Counter()
for u, v in G.edges():
    cu, cv = node_to_community.get(u), node_to_community.get(v)
    if cu is not None and cv is not None and cu != cv:
        edge_counts[(min(cu, cv), max(cu, cv))] += 1

for (cu, cv), w in edge_counts.items():
    meta.add_edge(str(cu), str(cv), weight=w, relation=f'{w} cross-community edges', confidence='AGGREGATED')

# 3. Export Aggregated Graph to HTML
meta_communities = {cid: [str(cid)] for cid in communities}
member_counts = {cid: len(members) for cid, members in communities.items()}
to_html(meta, meta_communities, 'graphify-out/graph.html', community_labels=labels, member_counts=member_counts)

print(f"Aggregated graph.html written with {meta.number_of_nodes()} community nodes.")
