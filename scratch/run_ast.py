import json
from graphify.extract import extract
from pathlib import Path

detect_path = Path('graphify-out/.graphify_detect.json')
detect = json.loads(detect_path.read_text(encoding='utf-16'))

code_files = [Path(f) for f in detect['files']['code']]

if code_files:
    result = extract(code_files, cache_root=Path('.'))
    Path('graphify-out/.graphify_ast.json').write_text(json.dumps(result, indent=2))
    print(f"AST: {len(result['nodes'])} nodes, {len(result['edges'])} edges")
else:
    Path('graphify-out/.graphify_ast.json').write_text(json.dumps({'nodes':[],'edges':[],'input_tokens':0,'output_tokens':0}))
    print("No code files found")
