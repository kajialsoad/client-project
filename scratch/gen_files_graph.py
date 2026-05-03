import json
from pathlib import Path
import networkx as nx
from graphify.build import build_from_json
from graphify.cluster import cluster
from graphify.export import to_html

# 1. Load Data
extract_path = Path('graphify-out/.graphify_extract.json')
if not extract_path.exists():
    graph_path = Path('graphify-out/graph.json')
    if graph_path.exists():
        print("Building from graph.json...")
        with open(graph_path, 'r', encoding='utf-8') as f:
            data = json.load(f)
    else:
        print("No graph data found.")
        exit(1)
else:
    print("Building from .graphify_extract.json...")
    data = json.loads(extract_path.read_text(encoding='utf-8'))

# 2. Filter to File Nodes only
file_nodes = []
for node in data['nodes']:
    if node.get('source_location') == 'L1' or node.get('label') == node.get('source_file'):
        # Ensure label is always the filename for clarity
        node['label'] = node.get('source_file', node.get('label'))
        file_nodes.append(node)

print(f"Found {len(file_nodes)} file-level nodes.")

# 3. Build a new graph with only these nodes
G_full = build_from_json(data)
G_files = nx.Graph()

for node in file_nodes:
    G_files.add_node(node['id'], **node)

subnode_to_file = {}
for node in data['nodes']:
    sfile = node.get('source_file')
    if sfile:
        for fn in file_nodes:
            if fn.get('source_file') == sfile:
                subnode_to_file[node['id']] = fn['id']
                break

for u, v in G_full.edges():
    fu = subnode_to_file.get(u)
    fv = subnode_to_file.get(v)
    if fu and fv and fu != fv:
        if G_files.has_edge(fu, fv):
            G_files[fu][fv]['weight'] = G_files[fu][fv].get('weight', 1) + 1
        else:
            G_files.add_edge(fu, fv, weight=1)

# 4. Cluster and Name Communities
communities = cluster(G_files)
labels = {}
for cid, members in communities.items():
    if not members:
        labels[cid] = f"Group {cid}"
        continue
    # Find the node with the highest degree in this community to name the group
    best_node = max(members, key=lambda nid: G_files.degree(nid))
    labels[cid] = G_files.nodes[best_node].get('label', f"Group {cid}")

# 5. Force font size to be visible
for nid in G_files.nodes:
    G_files.nodes[nid]['font'] = {'size': 14, 'color': '#ffffff'}

print(f"Exporting file-level graph with {G_files.number_of_nodes()} nodes...")
to_html(G_files, communities, 'graphify-out/graph.html', community_labels=labels)
print("Done! Updated graphify-out/graph.html")
