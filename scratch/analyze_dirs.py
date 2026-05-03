import json
from pathlib import Path
from collections import Counter

detect_path = Path('graphify-out/.graphify_detect.json')
if not detect_path.exists():
    print("Detection file not found")
    exit(1)

content = detect_path.read_text(encoding='utf-16')
d = json.loads(content)

base = Path('G:/Lup-main')
dirs = []
all_files = [f for types in d['files'].values() for f in types]

for f in all_files:
    try:
        rel = Path(f).relative_to(base)
        if len(rel.parts) > 1:
            dirs.append(rel.parts[0])
        else:
            dirs.append('.')
    except ValueError:
        continue

print(json.dumps(Counter(dirs).most_common(10)))
