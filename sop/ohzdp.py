# -*- coding: utf-8 -*-
"""
人畜共通傳染病重要性排序：權重、計分、排序與敏感度一次算完。

用法：
    python3 ohzdp.py 資料夾

資料夾裡放這些 CSV（欄名見 templates/）：
    設定.csv   準則.csv   題目.csv   投票.csv   評分.csv
結果寫到「資料夾/結果/」。

只用 Python 內建功能（3.8 以上），不需要安裝任何套件。
"""
import csv
import math
import os
import re
import sys
from fractions import Fraction

RI = {1: 0.0, 2: 0.0, 3: 0.58, 4: 0.90, 5: 1.12, 6: 1.24, 7: 1.32, 8: 1.41, 9: 1.45, 10: 1.49}
TOL = 1e-9

# 設定：預設值與可以填的值
DEFAULTS = {
    '權重來源': '投票',
    '投票合併': '每機關等權',
    '合併方式': 'AIP',
    '權重用法': '小數權重',
    '先除以滿分': '是',
    '一致性門檻': '0.10',
    'CR不通過的票': '排除',
    '缺資料時': '停止排序',
    '看前幾名': '5',
}
ALLOWED = {
    '權重來源': ['投票', '準則表'],
    '投票合併': ['每機關等權', '每人等權'],
    '合併方式': ['AIP', 'AIJ'],
    '權重用法': ['小數權重', '順位權重'],
    '先除以滿分': ['是', '否'],
    'CR不通過的票': ['排除', '保留並標示'],
    '缺資料時': ['停止排序', '先排其他'],
}
ALIASES = {'一署一票': '每機關等權', '每署等權': '每機關等權', 'aip': 'AIP', 'aij': 'AIJ'}
STATUSES = ['確定', '待確認', '待查']

problems = []   # 需要人處理的事項
notes = []      # 只是提醒，不用處理
OUTPUTS = ['01_投票檢查.csv', '02_權重.csv', '03_機關看法相反.csv', '04_排序.csv', '05_敏感度.csv']
FILE_NOTE = {'01_投票檢查.csv': '每張票的一致性', '02_權重.csv': '各機關與合併權重',
             '03_機關看法相反.csv': '機關之間方向相反的比較', '04_排序.csv': '每個疾病各準則的得分、貢獻與名次',
             '05_敏感度.csv': '換個做法時名次怎麼變'}


def stop(msg):
    sys.exit('\n停下來了：' + msg + '\n')


# ---------------------------------------------------------------- 讀檔
def read_csv(folder, name, required=True):
    path = os.path.join(folder, name)
    if not os.path.exists(path):
        if required:
            stop(f'找不到 {path}。請從 templates/ 複製一份來填。')
        return None
    text = None
    for enc in ('utf-8-sig', 'cp950'):
        try:
            with open(path, encoding=enc, newline='') as f:
                text = f.read()
            if enc == 'cp950':
                notes.append(f'{name} 是 Big5 編碼，已自動讀取。建議在 Excel 另存時選「CSV UTF-8」。')
            break
        except UnicodeDecodeError:
            continue
    if text is None:
        stop(f'{name} 的文字編碼讀不出來。請用 Excel 開啟後，另存新檔，存檔類型選「CSV UTF-8（逗號分隔）」。')
    rows = [dict((k.strip(), (v or '').strip()) for k, v in r.items() if k) for r in csv.DictReader(text.splitlines())]
    return [r for r in rows if any(r.values())]


def need(row, col, fname, i):
    v = row.get(col, '')
    if v == '':
        stop(f'{fname} 第 {i + 2} 列的「{col}」是空的。')
    return v


def num(text, fname, i, col):
    t = text.replace('／', '/').replace('：', ':').strip()
    if re.search(r'月|日|\d{4}[/-]\d', t):
        stop(f'{fname} 第 {i + 2} 列的「{col}」是「{text}」，看起來被 Excel 轉成日期了。'
             f'請把這一欄的格式設成「文字」後重新輸入，或改填小數（例如 1/2 填 0.5）。')
    try:
        return float(Fraction(t))
    except (ValueError, ZeroDivisionError):
        stop(f'{fname} 第 {i + 2} 列的「{col}」不是數字：{text}')


def nums(text, fname, i, col):
    """「可能改成」可以填好幾個數字，用頓號或逗號隔開。"""
    parts = [p for p in re.split(r'[、,，;；\s]+', text) if p]
    return [num(p, fname, i, col) for p in parts]


def write_csv(path, header, rows):
    with open(path, 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.writer(f)
        w.writerow(header)
        w.writerows(rows)


def fmt(x, d=3):
    return '' if x is None else f'{x:.{d}f}'


def read_settings(folder):
    st = dict(DEFAULTS)
    for i, r in enumerate(read_csv(folder, '設定.csv', required=False) or []):
        k, v = r.get('設定', ''), r.get('值', '')
        if k == '':
            continue
        if k not in DEFAULTS:
            stop(f'設定.csv 第 {i + 2} 列：不認得「{k}」這個設定。可以用的設定有：{"、".join(DEFAULTS)}。')
        if v == '':
            continue
        v = ALIASES.get(v, ALIASES.get(v.lower(), v))
        if k in ALLOWED and v not in ALLOWED[k]:
            stop(f'設定.csv 第 {i + 2} 列：「{k}」填的是「{v}」，只能填：{"、".join(ALLOWED[k])}。')
        st[k] = v
    try:
        thr = float(st['一致性門檻'])
        assert 0 < thr < 1
    except (ValueError, AssertionError):
        stop(f'設定.csv：「一致性門檻」要填 0 到 1 之間的小數，例如 0.10。目前是「{st["一致性門檻"]}」。')
    try:
        top = int(st['看前幾名'])
        assert top >= 1
    except (ValueError, AssertionError):
        stop(f'設定.csv：「看前幾名」要填正整數，例如 5。目前是「{st["看前幾名"]}」。')
    return st, thr, top


# ---------------------------------------------------------------- AHP
def ahp_weights(M):
    n = len(M)
    col = [sum(M[i][j] for i in range(n)) for j in range(n)]
    w = [sum(M[i][j] / col[j] for j in range(n)) / n for i in range(n)]
    if n <= 2:
        return w, 0.0
    lam = sum(sum(M[i][j] * w[j] for j in range(n)) / w[i] for i in range(n)) / n
    ci = (lam - n) / (n - 1)
    return w, max(ci / RI[n], 0.0)


def geo_mean_vectors(vs):
    n = len(vs[0])
    g = [math.exp(sum(math.log(v[i]) for v in vs) / len(vs)) for i in range(n)]
    s = sum(g)
    return [x / s for x in g]


def geo_mean_matrices(ms):
    n = len(ms[0])
    return [[math.exp(sum(math.log(m[i][j]) for m in ms) / len(ms)) for j in range(n)] for i in range(n)]


def merge(people, how, by):
    """people: list of dict(id, agency, M, w)。回傳合併後權重。
    每機關等權：同機關的人先合併成一份，機關之間再等權合併。"""
    if by == '每機關等權':
        groups = {}
        for p in people:
            groups.setdefault(p['agency'], []).append(p)
        groups = list(groups.values())
    else:
        groups = [[p] for p in people]
    if how == 'AIJ':
        gm = geo_mean_matrices([geo_mean_matrices([p['M'] for p in g]) for g in groups])
        return ahp_weights(gm)[0]
    return geo_mean_vectors([geo_mean_vectors([p['w'] for p in g]) for g in groups])


def rank_weights(weights, ids, cname=None, warn=False):
    """權重由大到小給 N..1 分；權重相同時給平均分。"""
    order = sorted(ids, key=lambda c: -weights[c])
    n = len(ids)
    out, i = {}, 0
    while i < n:
        j = i
        while j + 1 < n and abs(weights[order[j + 1]] - weights[order[i]]) < 1e-6:
            j += 1
        pts = sum(n - k for k in range(i, j + 1)) / (j - i + 1)
        for k in range(i, j + 1):
            out[order[k]] = pts
        if j > i and warn:
            problems.append(f'準則「{"」「".join(cname[c] for c in order[i:j + 1])}」的權重相同，順位權重各給 {pts:g} 分。'
                            f'請工作小組確認這樣處理可以。')
        i = j + 1
    return out


# ---------------------------------------------------------------- 計分
def rank_list(totals):
    return {d: 1 + sum(1 for e in totals if totals[e] > totals[d] + TOL) for d in totals}


def score_all(scores, qinfo, cmax, crit_ids, w, standardize, override=None):
    totals, parts = {}, {}
    for d, qs in scores.items():
        raw = {c: 0.0 for c in crit_ids}
        for q, v in qs.items():
            if override and (d, q) in override:
                v = override[(d, q)]
            raw[qinfo[q]['crit']] += v
        val = {c: (raw[c] / cmax[c] if standardize else raw[c]) for c in crit_ids}
        parts[d] = (raw, val)
        totals[d] = sum(w[c] * val[c] for c in crit_ids)
    return totals, parts


# ---------------------------------------------------------------- 主程式
def main(folder):
    out = os.path.join(folder, '結果')
    os.makedirs(out, exist_ok=True)
    for f in OUTPUTS + ['報告.md']:          # 清掉上一次的結果，避免看到過期的檔案
        if os.path.exists(os.path.join(out, f)):
            os.remove(os.path.join(out, f))

    st, thr, top_n = read_settings(folder)

    # 準則
    crits = read_csv(folder, '準則.csv')
    if not crits:
        stop('準則.csv 沒有資料。')
    crit_ids = [need(r, '準則代碼', '準則.csv', i) for i, r in enumerate(crits)]
    if len(set(crit_ids)) != len(crit_ids):
        stop('準則.csv 的「準則代碼」有重複。')
    if len(crit_ids) > 10:
        stop(f'準則有 {len(crit_ids)} 個，這個程式最多支援 10 個。方法學建議 5 到 9 個。')
    cname = {r['準則代碼']: r.get('準則名稱', '') or r['準則代碼'] for r in crits}

    # 題目
    qinfo = {}
    for i, r in enumerate(read_csv(folder, '題目.csv') or []):
        q = need(r, '題號', '題目.csv', i)
        if q in qinfo:
            stop(f'題目.csv 第 {i + 2} 列：題號 {q} 重複了。')
        c = need(r, '準則代碼', '題目.csv', i)
        if c not in cname:
            stop(f'題目.csv 第 {i + 2} 列：準則代碼 {c} 不在準則.csv 裡。')
        mx = num(need(r, '滿分', '題目.csv', i), '題目.csv', i, '滿分')
        if mx <= 0:
            stop(f'題目.csv 第 {i + 2} 列：滿分要大於 0。')
        qinfo[q] = {'crit': c, 'max': mx}
    cmax = {c: sum(v['max'] for v in qinfo.values() if v['crit'] == c) for c in crit_ids}
    for c in crit_ids:
        if cmax[c] <= 0:
            stop(f'準則「{cname[c]}」在題目.csv 裡沒有題目。')

    # ---------------- 權重
    people, agency_w, agencies = [], {}, []
    if st['權重來源'] == '投票':
        ballots = read_csv(folder, '投票.csv', required=False)
        if not ballots:
            stop('設定的權重來源是「投票」，但找不到投票.csv 或裡面沒有資料。只有合併後的權重的話，把設定改成「準則表」，並在準則.csv 填權重。')
        votes, seen, all_ag, blank_ag = {}, {}, set(), False
        for i, r in enumerate(ballots):
            vid = need(r, '投票人', '投票.csv', i)
            ag = r.get('機關', '')
            if ag == '':
                ag, blank_ag = '未填機關', True
            all_ag.add(ag)
            a, b = need(r, '左準則', '投票.csv', i), need(r, '右準則', '投票.csv', i)
            for x in (a, b):
                if x not in cname:
                    stop(f'投票.csv 第 {i + 2} 列：準則代碼 {x} 不在準則.csv 裡。')
            if a == b:
                stop(f'投票.csv 第 {i + 2} 列：左右兩邊是同一個準則。')
            v = num(need(r, '左比右', '投票.csv', i), '投票.csv', i, '左比右')
            if not (1 / 9 - 1e-6 <= v <= 9 + 1e-6):
                stop(f'投票.csv 第 {i + 2} 列：「左比右」要在 1/9 到 9 之間，目前是 {v:g}。')
            key = (vid, ag, frozenset((a, b)))
            if key in seen:
                stop(f'投票.csv 第 {i + 2} 列：{vid}（{ag}）的 {a} 和 {b} 已經在第 {seen[key]} 列比過了。'
                     f'同一個人同一組只能填一次；如果是兩位同名的代表，請在名字後面加編號區分。')
            seen[key] = i + 2
            votes.setdefault((vid, ag), {})[(a, b)] = v
        if blank_ag and st['投票合併'] == '每機關等權':
            problems.append('投票.csv 有些列的「機關」是空的，這些票被當成同一個「未填機關」。請補上機關名稱。')
        n = len(crit_ids)
        rows = []
        for (vid, ag), pv in votes.items():
            M = [[1.0] * n for _ in range(n)]
            missing = []
            for i in range(n):
                for j in range(i + 1, n):
                    a, b = crit_ids[i], crit_ids[j]
                    if (a, b) in pv:
                        M[i][j], M[j][i] = pv[(a, b)], 1 / pv[(a, b)]
                    elif (b, a) in pv:
                        M[j][i], M[i][j] = pv[(b, a)], 1 / pv[(b, a)]
                    else:
                        missing.append(f'{a}對{b}')
            if missing:
                problems.append(f'{vid}（{ag}）少了 {len(missing)} 組比較：{"、".join(missing)}。這張票先不計入，請補齊。')
                rows.append([vid, ag, n * (n - 1) // 2 - len(missing), '', '不計入', '比較沒填完'])
                continue
            w, cr = ahp_weights(M)
            ok = cr < thr
            use = ok or st['CR不通過的票'] == '保留並標示'
            if not ok:
                problems.append(f'{vid}（{ag}）的一致性 CR = {cr:.3f}，超過 {thr:g}，前後的比較有矛盾。'
                                f'{"這張票先不計入，" if not use else ""}請本人回頭檢查後重填。')
            rows.append([vid, ag, n * (n - 1) // 2, fmt(cr), '通過' if ok else ('未通過，照樣計入' if use else '未通過，不計入'),
                         '' if ok else '請本人回頭檢查比較方向與強度後重填'])
            if use:
                people.append({'id': vid, 'agency': ag, 'M': M, 'w': w})
        write_csv(os.path.join(out, '01_投票檢查.csv'), ['投票人', '機關', '比較組數', 'CR', '結果', '要處理的事'], rows)
        if not people:
            stop('沒有可以計算的票。請看 結果/01_投票檢查.csv。')

        agencies = sorted({p['agency'] for p in people})
        for ag in sorted(all_ag - set(agencies)):
            problems.append(f'{ag}的票全部不計入，這次的權重裡沒有{ag}的意見。請先處理這個機關的票。')
        for ag in agencies:
            agency_w[ag] = dict(zip(crit_ids, merge([p for p in people if p['agency'] == ag], st['合併方式'], '每人等權')))
        merged = dict(zip(crit_ids, merge(people, st['合併方式'], st['投票合併'])))

        # 機關之間看法方向相反
        drows = []
        if len(agencies) >= 2:
            ag_mat = {ag: geo_mean_matrices([p['M'] for p in people if p['agency'] == ag]) for ag in agencies}
            for i in range(n):
                for j in range(i + 1, n):
                    vals = {ag: ag_mat[ag][i][j] for ag in agencies}
                    if max(vals.values()) > 1.1 and min(vals.values()) < 1 / 1.1:
                        a, b = cname[crit_ids[i]], cname[crit_ids[j]]

                        def say(v):
                            if 1 / 1.1 <= v <= 1.1:
                                return '兩者差不多'
                            return f'{a if v > 1 else b}較重要（約 {(v if v > 1 else 1 / v):.1f} 倍）'
                        desc = '；'.join(f'{ag}：{say(v)}' for ag, v in vals.items())
                        drows.append([a, b, desc])
            for a, b, desc in drows:
                problems.append(f'「{a}」對「{b}」，各機關看法方向相反（{desc}）。合併後會互相抵銷，建議先討論，再請各機關重投這一組。')
        write_csv(os.path.join(out, '03_機關看法相反.csv'), ['左準則', '右準則', '各機關看法'], drows)
    else:
        merged = {}
        for i, r in enumerate(crits):
            v = num(need(r, '權重', '準則.csv', i), '準則.csv', i, '權重')
            if v < 0:
                stop(f'準則.csv 第 {i + 2} 列：權重不能是負數。')
            merged[r['準則代碼']] = v
        s = sum(merged.values())
        if s <= 0:
            stop('準則.csv 的權重加起來是 0，請填權重。')
        if abs(s - 1) > 0.001:
            notes.append(f'準則.csv 的權重加起來是 {s:g}，已自動換算成加起來等於 1。')
        merged = {c: v / s for c, v in merged.items()}

    rw = rank_weights(merged, crit_ids, cname, warn=(st['權重用法'] == '順位權重'))
    use_w = rw if st['權重用法'] == '順位權重' else merged
    header = ['準則代碼', '準則名稱'] + [f'{ag}權重' for ag in agencies] + ['合併權重', '順位權重', '計分時使用']
    write_csv(os.path.join(out, '02_權重.csv'), header,
              [[c, cname[c]] + [fmt(agency_w[ag][c], 4) for ag in agencies] + [fmt(merged[c], 4), f'{rw[c]:g}', fmt(use_w[c], 4)]
               for c in sorted(crit_ids, key=lambda c: -merged[c])])

    report = {'st': st, 'merged': merged, 'rw': rw, 'cname': cname, 'crit_ids': crit_ids,
              'agency_w': agency_w, 'people': people}

    # ---------------- 計分
    srows = read_csv(folder, '評分.csv', required=False)
    if not srows:
        notes.append('還沒有評分.csv，這次只算了權重。')
        write_report(out, report, None)
        return

    names, scores, pending, missing = {}, {}, {}, []
    seen = {}
    for i, r in enumerate(srows):
        d = need(r, '疾病代碼', '評分.csv', i)
        names[d] = r.get('疾病名稱', '') or names.get(d, d)
        q = need(r, '題號', '評分.csv', i)
        if q not in qinfo:
            stop(f'評分.csv 第 {i + 2} 列：題號 {q} 不在題目.csv 裡。')
        if (d, q) in seen:
            stop(f'評分.csv 第 {i + 2} 列：{names[d]} 第 {q} 題在第 {seen[(d, q)]} 列已經有了。同一個疾病同一題只能有一列。')
        seen[(d, q)] = i + 2
        status = r.get('狀態', '') or '確定'
        if status not in STATUSES:
            stop(f'評分.csv 第 {i + 2} 列：狀態是「{status}」，只能填：{"、".join(STATUSES)}。')
        if r.get('分數', '') == '' or status == '待查':
            missing.append((d, q))
            continue
        v = num(r['分數'], '評分.csv', i, '分數')
        mx = qinfo[q]['max']
        if v < 0 or v > mx + 1e-9:
            stop(f'評分.csv 第 {i + 2} 列：{names[d]} 第 {q} 題的分數 {v:g} 超出 0 到 {mx:g}。')
        scores.setdefault(d, {})[q] = v
        if status == '待確認':
            if r.get('可能改成', ''):
                alts = nums(r['可能改成'], '評分.csv', i, '可能改成')
                for a in alts:
                    if a < 0 or a > mx + 1e-9:
                        stop(f'評分.csv 第 {i + 2} 列：{names[d]} 第 {q} 題的「可能改成」{a:g} 超出 0 到 {mx:g}。')
                pending[(d, q)] = ([a for a in alts if abs(a - v) > TOL], False)
            else:
                auto = [a for a in (0.0, mx) if abs(a - v) > TOL]
                pending[(d, q)] = (auto, True)
                notes.append(f'{names[d]} 第 {q} 題是待確認，但沒填「可能改成」，敏感度分析自動測 0 分和滿分 {mx:g} 分。')
    for d in list(names):
        for q in qinfo:
            if (d, q) not in seen:
                missing.append((d, q))
    incomplete = sorted({d for d, _ in missing})
    for d, q in missing:
        problems.append(f'{names[d]} 第 {q} 題還沒有分數（待查），請補資料。')
    if pending:
        notes.append(f'有 {len(pending)} 格是待確認，已照目前的分數排序，並在敏感度分析測試改分後的影響。')
    if incomplete and st['缺資料時'] == '停止排序':
        problems.append(f'有 {len(incomplete)} 個疾病缺資料，設定是「停止排序」，這次不排名次。補齊後再跑一次，或把設定改成「先排其他」。')
        write_report(out, report, {'stopped': True, 'names': names, 'incomplete': incomplete})
        return
    scores = {d: v for d, v in scores.items() if d not in incomplete}
    if not scores:
        problems.append('沒有任何一個疾病的題目是齊全的，所以排不出名次。請先補資料。')
        write_report(out, report, {'stopped': True, 'names': names, 'incomplete': incomplete})
        return

    std = st['先除以滿分'] == '是'
    totals, parts = score_all(scores, qinfo, cmax, crit_ids, use_w, std)
    top = max(totals.values())
    if top <= 0:
        stop('所有疾病的總分都是 0，排不出名次。請檢查評分.csv 的分數。')
    ranks = rank_list(totals)
    order = sorted(totals, key=lambda d: (ranks[d], d))
    npend = {d: sum(1 for (e, _) in pending if e == d) for d in totals}
    header = ['名次', '疾病代碼', '疾病名稱'] + [f'{cname[c]}（得分／滿分）' for c in crit_ids] + \
             [f'{cname[c]}（貢獻）' for c in crit_ids] + ['總分', '正規化分數', '待確認格數']
    rows = []
    for d in order:
        raw, val = parts[d]
        rows.append([ranks[d], d, names[d]] + [f'{raw[c]:g} 分／滿分 {cmax[c]:g}' for c in crit_ids] +
                    [fmt(use_w[c] * val[c], 4) for c in crit_ids] + [fmt(totals[d], 4), fmt(totals[d] / top), npend[d]])
    write_csv(os.path.join(out, '04_排序.csv'), header, rows)

    # ---------------- 敏感度
    base_top = {d for d in order if ranks[d] <= top_n}

    def compare(label, w, standardize, override=None):
        t, _ = score_all(scores, qinfo, cmax, crit_ids, w, standardize, override)
        rk = rank_list(t)
        newtop = {d for d in t if rk[d] <= top_n}
        moved = [f'{names[d]} {ranks[d]}→{rk[d]}' for d in order if rk[d] != ranks[d]]
        return [label, '相同' if newtop == base_top else '不同',
                '、'.join(names[d] for d in sorted(newtop - base_top)) or '無',
                '、'.join(names[d] for d in sorted(base_top - newtop)) or '無',
                '；'.join(moved) or '名次都不變']

    def weights_for(w):
        return rank_weights(w, crit_ids) if st['權重用法'] == '順位權重' else w

    sens = []
    other = '順位權重' if st['權重用法'] == '小數權重' else '小數權重'
    sens.append(compare(f'改用{other}', rw if other == '順位權重' else merged, std))
    sens.append(compare('不先除以滿分' if std else '先除以滿分', use_w, not std))
    if people and len(agency_w) >= 2:
        alt = '每人等權' if st['投票合併'] == '每機關等權' else '每機關等權'
        sens.append(compare(f'投票改成{alt}', weights_for(dict(zip(crit_ids, merge(people, st['合併方式'], alt)))), std))
        for ag in agencies:
            sens.append(compare(f'只用{ag}的權重', weights_for(agency_w[ag]), std))
    for (d, q), (alts, auto) in pending.items():
        if d not in scores:
            continue
        for a in alts:
            tag = '（自動測試）' if auto else ''
            sens.append(compare(f'{names[d]} 第 {q} 題從 {scores[d][q]:g} 分改成 {a:g} 分{tag}', use_w, std, {(d, q): a}))
    firsts = {k: v[0][0] for k, v in pending.items() if not v[1] and v[0] and k[0] in scores}
    if len(firsts) > 1:
        sens.append(compare('所有待確認同時改成「可能改成」的第一個值', use_w, std, firsts))
    write_csv(os.path.join(out, '05_敏感度.csv'),
              ['情境', f'前 {top_n} 名組成', '新進前段', '掉出前段', '名次有變的疾病'], sens)

    report.update({'stopped': False, 'names': names, 'order': order, 'ranks': ranks, 'totals': totals, 'top': top,
                   'sens': sens, 'incomplete': incomplete, 'npend': npend, 'top_n': top_n})
    write_report(out, report, report)


# ---------------------------------------------------------------- 報告
def write_report(out, r, s):
    st, cname, crit_ids = r['st'], r['cname'], r['crit_ids']
    L = ['# 計算結果', '']
    L += ['## 需要人處理的事', '']
    L += [f'- {p}' for p in problems] if problems else ['- 沒有。']
    if notes:
        L += ['', '## 提醒', ''] + [f'- {p}' for p in notes]
    L += ['', '## 這次的設定', '', '| 設定 | 值 |', '| --- | --- |'] + [f'| {k} | {v} |' for k, v in st.items()]
    L += ['', '## 權重', '']
    ags = sorted(r['agency_w'])
    L += ['| 準則 | ' + ''.join(f'{a} | ' for a in ags) + '合併權重 | 順位權重 |',
          '| --- | ' + '--- | ' * len(ags) + '--- | --- |']
    for c in sorted(crit_ids, key=lambda c: -r['merged'][c]):
        L.append(f'| {cname[c]} | ' + ''.join(f'{r["agency_w"][a][c]:.3f} | ' for a in ags) + f'{r["merged"][c]:.3f} | {r["rw"][c]:g} |')
    if r['people']:
        L += ['', f'共 {len(r["people"])} 張票計入，來自 {len(ags)} 個機關；合併方式：{st["投票合併"]}。']
    if s is None:
        L += ['', '還沒有評分資料，所以沒有排序。']
    elif s.get('stopped'):
        L += ['', '## 排序', '', '**這次沒有排名次**：以下疾病還有題目沒有分數。', '']
        L += [f'- {s["names"][d]}' for d in s['incomplete']]
    else:
        L += ['', '## 排序', '', '第 1 名的正規化分數是 1.000，其他疾病是「跟第 1 名比起來有幾成」。', '',
              '| 名次 | 疾病 | 正規化分數 | 待確認格數 |', '| --- | --- | --- | --- |']
        for d in s['order']:
            L.append(f'| {s["ranks"][d]} | {s["names"][d]} | {s["totals"][d] / s["top"]:.3f} | {s["npend"][d]} |')
        if s['incomplete']:
            L += ['', '缺資料、這次沒有排進去的疾病：' + '、'.join(s['names'][d] for d in s['incomplete'])]
        L += ['', f'## 敏感度：換個做法，前 {s["top_n"]} 名會不會變', '',
              '| 情境 | 前段組成 | 新進前段 | 掉出前段 |', '| --- | --- | --- | --- |']
        for row in s['sens']:
            L.append(f'| {row[0]} | {row[1]} | {row[2]} | {row[3]} |')
        L += ['', '每個情境哪些疾病名次有變，見 `05_敏感度.csv`。']
    L += ['', '## 檔案', ''] + [f'- `{f}`：{FILE_NOTE[f]}' for f in OUTPUTS if os.path.exists(os.path.join(out, f))] + ['']
    with open(os.path.join(out, '報告.md'), 'w', encoding='utf-8') as f:
        f.write('\n'.join(L))
    print('\n'.join(L))


if __name__ == '__main__':
    if len(sys.argv) != 2 or not os.path.isdir(sys.argv[1]):
        stop('用法：python3 ohzdp.py 資料夾')
    main(sys.argv[1])
