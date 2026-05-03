import json
from pathlib import Path
from graphify.build import build_from_json
from graphify.cluster import cluster, score_all
from graphify.analyze import god_nodes, surprising_connections, suggest_questions
from graphify.report import generate
from graphify.export import to_json, to_html

# 1. Merge AST data
ast_path = Path('graphify-out/.graphify_ast.json')
if not ast_path.exists():
    print("AST file not found")
    exit(1)

ast_data = json.loads(ast_path.read_text())
merged = {
    'nodes': ast_data['nodes'],
    'edges': ast_data['edges'],
    'hyperedges': [],
    'input_tokens': 0,
    'output_tokens': 0
}
Path('graphify-out/.graphify_extract.json').write_text(json.dumps(merged, indent=2), encoding='utf-8')

# 2. Build Graph
G = build_from_json(merged)
communities = cluster(G)
cohesion = score_all(G, communities)
gods = god_nodes(G)
surprises = surprising_connections(G, communities)

# 3. Dummy Labels
labels = {cid: f"Module {cid}" for cid in communities}

# 4. Generate Report and HTML
detect = json.loads(Path('graphify-out/.graphify_detect.json').read_text(encoding='utf-16'))
questions = suggest_questions(G, communities, labels)

report = generate(G, communities, cohesion, labels, gods, surprises, detect, {'input':0,'output':0}, '.', suggested_questions=questions)
Path('graphify-out/GRAPH_REPORT.md').write_text(report, encoding='utf-8')
to_json(G, communities, 'graphify-out/graph.json')

# Export to HTML
to_html(G, communities, 'graphify-out/graph.html', community_labels=labels)
print(f"Graph generated: {G.number_of_nodes()} nodes, {G.number_of_edges()} edges")
print("HTML file created at graphify-out/graph.html")
