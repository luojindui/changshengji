"""Generate isolated review briefs or check a release decision. Python 3.9+."""
import argparse
import hashlib
import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ROLES = {
    'novice': '新手。仅从游戏入口自由探索，不看攻略，不加速。记录前 30 秒理解的目标、第一次主动选择和第一次困惑。没找到入口也要保留过程。',
    'casual': '休闲。仅从游戏入口游玩。记录默认策略下累计 10 分钟、1 小时、8 小时的归来体验和下一步。可模拟时间与前后台，禁止改档，注明操作与时钟。',
    'balance': '数值。先记录游戏中的选择，再允许读引擎、测试并在独立副本复现。固定种子，对比至少两组装备或策略，报告收益、代价、样本和异常。',
    'design': '策划。先独立游玩，记录一次目标、选择、结果和再次游玩的动机。完成记录后才对照设计总纲，指出最弱的一环和最小改进。',
    'art': '美术。只看本次构建的桌面、手机截图和运行画面，先记录视觉层级、可读性、动作问题，再看概念稿。静帧不能证明动画质量。',
    'qa': 'QA。独立副本运行类型检查、测试、构建和三个浏览器脚本。覆盖坏档、重复恢复、双标签、触控和边界条件。说明性能样本与未测平台。',
}
# One accountable reviewer per criterion. Scores are earned points, not percentages.
RUBRIC = {
    '趣味性': ('design',20), '挂机期待感': ('casual',15), '策略深度': ('balance',15),
    '美术表现': ('art',15), '操作体验': ('novice',10), '世界沉浸感': ('design',10),
    '数值平衡': ('balance',5), '移动端体验': ('qa',5), '稳定性': ('qa',5),
}
CHECKS = ['类型检查','自动化测试','构建','浏览器通关','存档恢复','触摸布局','独立复测']

def digest():
    return hashlib.sha256((ROOT/'dist/play.html').read_bytes()).hexdigest()

def prepare(folder):
    sha = digest()
    revision = subprocess.check_output(['git','rev-parse','HEAD'], cwd=ROOT, text=True).strip()
    folder.mkdir(parents=True, exist_ok=False)
    report = dict(commit=revision, sha256=sha, reviews={}, checks=dict.fromkeys(CHECKS), issues=[])
    for role, task in ROLES.items():
        scores = {k:None for k,(owner,_) in RUBRIC.items() if owner==role}
        report['reviews'][role] = dict(evidence='',scores=scores)
        weights = '、'.join(f'{k}满分{RUBRIC[k][1]}' for k in scores)
        brief = f"""你是独立评测员。{task}
入口 dist/play.html，构建 SHA256 {sha}。仅用临时浏览器或测试副本。禁止查看其他报告、修改项目、访问真实存档或联网发布。
返回实际环境、操作步骤、预期与实际、证据、影响、优先级和局限。异常请标明可复现条件。
{weights}。逐项给整数分并附依据。无证据填 null。0 表示无法完成，半分值表示明显受阻，八成表示顺畅，满分需跨情境复现。
"""
        (folder/f'{role}.txt').write_text(brief,encoding='utf-8')
    (folder/'decision.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')

def assess(data, sha):
    reasons = []
    total = 0
    if sha != data.get('sha256') or not data.get('commit'):
        reasons.append('构建不一致或缺少提交')
    reviews = data.get('reviews',{})
    for role in ROLES:
        evidence = reviews.get(role,{}).get('evidence')
        if not isinstance(evidence,str) or not evidence.strip():
            reasons.append(role+' 缺少证据')
    for key,(role,limit) in RUBRIC.items():
        score = reviews.get(role,{}).get('scores',{}).get(key)
        if type(score) is not int or not 0<=score<=limit:
            reasons.append(key+' 待评或超出范围')
        else:
            total += score
    complete = not reasons
    if complete and total<80:
        reasons.append('总分低于 80')
    for key in CHECKS:
        if data.get('checks',{}).get(key) is not True:
            reasons.append(key+' 未通过')
    for issue in data['issues']:
        if issue.get('priority') not in ('P0','P1','P2','P3') or not issue.get('id'):
            reasons.append('问题缺少编号或优先级')
        elif issue['priority'] in ('P0','P1'):
            proof = issue.get('retest')
            if issue.get('passed') is not True or not isinstance(proof,str) or not proof.strip():
                reasons.append(issue['id']+' 未通过复测或缺少证据')
    return total if complete else None,reasons

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('mode',choices=['prepare','check'])
    parser.add_argument('folder',type=Path)
    args=parser.parse_args()
    if args.mode=='prepare':
        prepare(args.folder)
    else:
        data=json.loads((args.folder/'decision.json').read_text(encoding='utf-8-sig'))
        total,reasons=assess(data,digest())
        print('待评' if total is None else f'{total}/100')
        print('；'.join(reasons) if reasons else '记录检查通过，待负责人核验原始证据')
        raise SystemExit(int(bool(reasons)))
