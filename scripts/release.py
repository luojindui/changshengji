"""Publish a reviewed, committed build from main. Run from repository root."""
import json
import subprocess
import sys
from pathlib import Path

def git(*args, data=None):
    return subprocess.check_output(['git', *args], input=data).decode().strip()

def require(ok, message):
    if not ok:
        raise SystemExit(message)

version = json.loads(Path('package.json').read_text(encoding='utf8'))['version']
tag = 'v'+version.removesuffix('.0')
folder = Path('docs/reviews')/tag
decision = folder/'decision.json'
require(git('branch','--show-current')=='main' and not git('status','--porcelain'), 'Clean main required')
require(git('remote','get-url','origin')=='https://github.com/luojindui/changshengji.git','Unexpected repository')
git('ls-files','--error-unmatch',decision.as_posix())
subprocess.run([sys.executable,'scripts/review.py','check',str(folder)],check=True)
review = json.loads(decision.read_text(encoding='utf-8-sig'))
source = review['commit']
git('merge-base','--is-ancestor',source,'HEAD')
git('diff','--exit-code',source,'HEAD','--','src','assets','play.html','package.json','pnpm-lock.yaml','vite.config.ts')
git('fetch','origin','main','gh-pages')
git('merge-base','--is-ancestor','origin/main','main')
base = git('rev-parse','origin/gh-pages')
blob = git('hash-object','-w','--no-filters','dist/play.html')
tree = git('mktree',data=f'100644 blob {blob}\tindex.html\n'.encode())
target = base
if tree != git('rev-parse',base+'^{tree}'):
    target = git('commit-tree',tree,'-p',base,'-m',f'Deploy {tag} from {source[:7]}')
if '--publish' not in sys.argv:
    print('Preflight passed. Use --publish only after manual evidence review.')
    sys.exit(0)
git('push','--atomic','origin','main:refs/heads/main',target+':refs/heads/gh-pages')
print('Published refs:',git('rev-parse','main'),target)
print('After Pages builds, run python scripts/pages-check.py to verify the live artifact.')
