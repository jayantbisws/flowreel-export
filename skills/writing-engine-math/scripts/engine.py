#!/usr/bin/env python3
"""loop-engine helper. Deterministic steps only; every judgment is made by an agent.

Commands
  extract  <agent_text_file> <out.json>        pull the single fenced JSON block out of an agent reply
  lines    <chain.json> [--blocks]             print a chain as numbered lines (or one block per line, for readers)
  dedupe   <spine1.json> ... --out <file>      drop near-duplicate spines (word overlap of long-loop + beats)
  tally    <verdicts.json> --out <file>        rank candidates from pairwise verdicts run in both orders
  stack    <parser.json> --ending close|open [--out <file>]   check the open/close structure
  reader   <reader1.json> ... --n <lines>      summarise blind-reader drop-off
  render   <chain.json> --format reel|post --out <final.md>   the piece, ready to paste, plus its ledger
  seal     <chain.json> --store <dir>               hide a chain for blind reading; prints a token
  reveal   <token> <i> --store <dir>                print only line i (readers call this once per line)
"""
import argparse, json, os, re, sys
from itertools import combinations


def load(p):
    with open(p) as f:
        return json.load(f)


def save(obj, p):
    with open(p, "w") as f:
        json.dump(obj, f, indent=2, ensure_ascii=False)


# ---------- extract ----------
def extract_json(text):
    blocks = re.findall(r"```(?:json)?\s*(\{.*?\}|\[.*?\])\s*```", text, re.S)
    for b in reversed(blocks):
        try:
            return json.loads(b)
        except json.JSONDecodeError:
            continue
    # fallback: first balanced {...}
    start = text.find("{")
    while start != -1:
        depth = 0
        for i in range(start, len(text)):
            if text[i] == "{":
                depth += 1
            elif text[i] == "}":
                depth -= 1
                if depth == 0:
                    try:
                        return json.loads(text[start:i + 1])
                    except json.JSONDecodeError:
                        break
        start = text.find("{", start + 1)
    raise SystemExit("extract: no valid JSON block found")


def cmd_extract(a):
    save(extract_json(open(a.src).read()), a.out)
    print(f"ok -> {a.out}")


# ---------- lines ----------
def cmd_lines(a):
    ch = load(a.chain)
    for l in ch["lines"]:
        if a.blocks:
            print(f"--- line {l['i']} ---\n{l['line']}\n")
        else:
            print(f"{l['i']}. {l['line']}")


# ---------- dedupe ----------
def words(s):
    return set(re.findall(r"[a-z']+", s.lower())) - {"the", "a", "an", "and", "of", "to", "is", "it", "in", "that", "why", "what", "how"}


def spine_text(sp):
    t = sp.get("long_loop", {}).get("question", "") + " " + str(sp.get("long_loop", {}).get("payoff", ""))
    t += " " + " ".join(b.get("beat", "") for b in sp.get("ledger", []))
    return words(t)


def cmd_dedupe(a):
    spines = [(p, load(p)) for p in a.files]
    kept = []
    for p, sp in spines:
        w = spine_text(sp)
        dup = False
        for kp, kw in kept:
            j = len(w & kw) / max(1, len(w | kw))
            if j > a.threshold:
                dup = True
                print(f"drop {p}: {j:.2f} overlap with {kp}")
                break
        if not dup:
            kept.append((p, w))
    save([p for p, _ in kept], a.out)
    print(f"kept {len(kept)}/{len(spines)} -> {a.out}")


# ---------- tally ----------
def cmd_tally(a):
    """verdicts.json: list of {"a": id, "b": id, "order": "ab"|"ba", "winner": "A"|"B"|"tie", "margin": ...}
    "A" always means the candidate shown first. Each pair should appear in both orders, from one or more judges."""
    vs = load(a.verdicts)
    # round 3: judges are shown codenames, not A/B. A verdict carries "names": {codename: id} and
    # "evidence": {codename: [{"quote": ...}]}. With --chains, a verdict whose quotes aren't in its own piece is dropped.
    norm = lambda x: " ".join(re.sub(r"[^a-z0-9 ]", " ", x.lower().replace("\u2019", "'")).split())
    kept, dropped = [], []
    for v in vs:
        names = v.get("names")
        if names:
            if a.chains:
                bad = []
                for code, pid in names.items():
                    d = load(os.path.join(a.chains, pid + ".json"))
                    body = norm(json.dumps(d) if "ledger" in d else " ".join(c["line"] for c in d["lines"]))
                    for ev in (v.get("evidence") or {}).get(code, []):
                        q = norm(ev.get("quote", "") if isinstance(ev, dict) else str(ev))
                        if len(q.split()) < 4 or q not in body:
                            bad.append(code)
                if bad:
                    dropped.append(f"{v.get('judge', '?')}-{v['order']}: quotes don't match {sorted(set(bad))}")
                    continue
            ids_ = list(names.values())
            first = names[v["first"]] if v.get("first") in names else ids_[0]
            w = v.get("winner")
            v = {"a": v["a"], "b": v["b"], "order": v["order"],
                 "winner": "tie" if w == "tie" else ("A" if names.get(w) == first else "B")}
        kept.append(v)
    vs = kept
    ids = sorted({v["a"] for v in vs} | {v["b"] for v in vs})
    # pool every verdict on a pair (any judge, either order); a tie or a flipped verdict splits the point
    by_pair = {}
    for v in vs:
        first, second = (v["a"], v["b"]) if v["order"] == "ab" else (v["b"], v["a"])
        win = {"A": first, "B": second}.get(v["winner"])
        by_pair.setdefault(tuple(sorted((v["a"], v["b"]))), []).append(win)
    points = {i: 0.0 for i in ids}
    flips = 0
    for pair, wins in by_pair.items():
        share = {i: 0.0 for i in pair}
        for w in wins:
            if w is None:
                for i in pair:
                    share[i] += 0.5
            else:
                share[w] += 1.0
        if all(share[i] >= 1 for i in pair):
            flips += 1                      # each side won at least once: disagreement
        for i in pair:
            points[i] += share[i] / len(wins)
    ranked = sorted(ids, key=lambda i: -points[i])
    out = {"ranked": ranked, "points": points, "disagreements": flips, "pairs_judged": len(by_pair),
           "dropped_verdicts": dropped}
    save(out, a.out)
    print(json.dumps(out, indent=2))


# ---------- stack ----------
def cmd_stack(a):
    pr = load(a.parser)
    lines = sorted(pr["lines"], key=lambda l: l["i"])
    n = len(lines)
    open_q, problems, depth_trace = [], [], []
    stats = {"unexpected_closes": 0, "expected_closes": 0, "vague_opens": 0, "pointed_opens": 0}
    for idx, l in enumerate(lines):
        i, last, first = l["i"], idx == n - 1, idx == 0
        raw = l.get("closes") or []
        # "Q1 (partly)" or an "advances" list = a partial answer: counts as paying something off, keeps the question open
        advances = [q.split()[0] for q in raw if "partly" in q] + list(l.get("advances") or [])
        closes = [q for q in raw if "partly" not in q]
        op = l.get("opens") or {}
        has_open = bool(op and op.get("question"))
        for q in advances:
            if q not in open_q:
                problems.append(f"line {i}: advances {q}, which is not open")
        for q in closes:
            if q in open_q:
                open_q.remove(q)
            else:
                problems.append(f"line {i}: closes {q}, which is not open")
        cq = l.get("close_quality", "none")
        if closes:
            stats["unexpected_closes" if cq == "unexpected" else "expected_closes"] += 1
        if has_open:
            open_q.append(op.get("id") or f"Q@{i}")
            sp = op.get("specificity", "")
            if sp == "vague":
                stats["vague_opens"] += 1
                problems.append(f"line {i}: vague open ('{op.get('question')}')")
            if sp == "pointed":
                stats["pointed_opens"] += 1
        if not first and not closes and not advances:
            problems.append(f"line {i}: closes nothing")
        if not last and not has_open:
            problems.append(f"line {i}: opens nothing")
        if not last and not open_q:
            problems.append(f"line {i}: EMPTY STACK, the reader has nothing left to wait for")
        if len(open_q) > 3:
            problems.append(f"line {i}: {len(open_q)} questions open (max 3)")
        depth_trace.append(len(open_q))
    # round 3: lines that only make sense if you've seen the plan, and lines that don't land on first hearing
    for l in lines:
        land = l.get("lands", "at once")
        if land == "confusing":
            problems.append(f"line {l['i']}: CONFUSING on first hearing ({l.get('lands_why', '')})")
        elif land == "after a beat":
            problems.append(f"line {l['i']}: takes a beat to land ({l.get('lands_why', '')})")
        if l.get("answers_unasked"):
            problems.append(f"line {l['i']}: UNASKED, answers a question no earlier line raised out loud")
    if a.chain:
        ch = {c["i"]: c["line"] for c in load(a.chain)["lines"]}
        norm = lambda x: " ".join(re.sub(r"[^a-z0-9 ]", " ", x.lower().replace("\u2019", "'")).split())
        for l in lines:
            t = ((l.get("opens") or {}).get("trigger") or "").strip()
            if (l.get("opens") or {}).get("question") and t and norm(t) not in norm(ch.get(l["i"], "")):
                problems.append(f"line {l['i']}: open's trigger words aren't in the line ('{t[:40]}')")
        wc = {i: len(x.split()) for i, x in ch.items()}
        total = sum(wc.values())
        lim = {"reel": (16, 150), "post": (32, 230)}[a.format]
        for i, w in sorted(wc.items()):
            if w > lim[0]:
                problems.append(f"line {i}: TOO LONG, {w} words (max {lim[0]} for a {a.format})")
        if total > lim[1]:
            problems.append(f"length: TOO LONG, {total} words in total (max {lim[1]} for a {a.format}"
                            + (", about 60 seconds spoken)" if a.format == "reel" else ")"))
    allowed_open = 1 if a.ending == "open" else 0
    if len(open_q) > allowed_open:
        problems.append(f"end: {len(open_q)} question(s) never paid off: {open_q} (allowed {allowed_open})")
    # diagram: ( for each open, ) for each close
    diagram = ""
    for l in lines:
        diagram += ")" * len(l.get("closes") or []) + ("(" if (l.get("opens") or {}).get("question") else "") + " "
    hard_marks = ["EMPTY STACK", "never paid off", "max 3", "not open", "CONFUSING", "UNASKED"]
    if a.format == "reel":
        hard_marks.append("TOO LONG")      # a reel that runs long loses the viewer; a long post is only a soft problem
    hard = [p for p in problems if any(m in p for m in hard_marks)]
    out = {"pass": not hard, "hard_problems": hard, "soft_problems": [p for p in problems if p not in hard],
           "depth_by_line": depth_trace, "diagram": diagram.strip(), **stats, "lines": n}
    if a.out:
        save(out, a.out)
    print(json.dumps(out, indent=2))


# ---------- reader ----------
def cmd_reader(a):
    res = []
    for p in a.files:
        r = load(p)
        r["lines"] = r.get("lines") or r.get("entries") or []
        for l in r["lines"]:
            l.setdefault("i", l.get("line"))
        drop = None
        ls = sorted(r["lines"], key=lambda x: x["i"])
        for l in ls:
            final = a.n and l["i"] >= a.n          # nothing held after the last line = finished, not dropped
            if l.get("swipe") or (not final and str(l.get("held_question", "")).strip().lower() in ("none", "", "null")):
                drop = l["i"]
                break
        r["lines"] = r.get("lines") or r.get("entries") or []
        for l in r["lines"]:
            l.setdefault("i", l.get("line"))
        curi = [l.get("curiosity", 0) for l in r["lines"]]
        res.append({"file": p, "drop_line": drop, "read_to_end": drop is None and len(r["lines"]) >= a.n,
                    "mean_curiosity": round(sum(curi) / max(1, len(curi)), 2),
                    "lost_me": [l["i"] for l in r["lines"] if l.get("lost")],      # lines the reader had to hear twice
                    "low_lines": [l["i"] for l in r["lines"] if l.get("curiosity", 0) <= 1 and l["i"] != a.n]})  # the ending has nothing left to wonder about
    print(json.dumps(res, indent=2))


# ---------- render ----------
def cmd_render(a):
    ch = load(a.chain)
    out = []
    if a.format == "reel":
        out.append("## Script\n")
        for l in ch["lines"]:
            out.append(f"{l['i']}. {l['line']}")
    else:
        out.append("## Post\n")
        out.append("\n\n".join(l["line"] for l in ch["lines"]))
    out.append("\n## Ledger\n")
    out.append("| # | Closes | Opens | Turn |\n|---|---|---|---|")
    for l in ch["lines"]:
        op = (l.get("opens") or {}).get("question", "—") or "—"
        out.append(f"| {l['i']} | {', '.join(l.get('closes') or []) or '—'} | {op} | {l.get('turn', '')} |")
    open(a.out, "w").write("\n".join(out) + "\n")
    print(f"ok -> {a.out}")


# ---------- seal / reveal (true line-by-line blindness) ----------
def cmd_seal(a):
    import base64, hashlib, os
    ch = load(a.chain)
    lines = [l["line"] for l in sorted(ch["lines"], key=lambda x: x["i"])]
    tok = hashlib.sha1(("|".join(lines) + a.chain).encode()).hexdigest()[:10]
    os.makedirs(a.store, exist_ok=True)
    enc = [base64.b64encode(x.encode()).decode() for x in lines]
    json.dump({"n": len(lines), "l": enc}, open(os.path.join(a.store, f".{tok}"), "w"))
    print(tok)


def cmd_reveal(a):
    import base64, os
    d = json.load(open(os.path.join(a.store, f".{a.token}")))
    if a.i < 1 or a.i > d["n"]:
        print("END (no more lines)")
        return
    print(f"line {a.i} of {d['n']}: " + base64.b64decode(d["l"][a.i - 1]).decode())


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("extract"); s.add_argument("src"); s.add_argument("out"); s.set_defaults(f=cmd_extract)
    s = sub.add_parser("lines"); s.add_argument("chain"); s.add_argument("--blocks", action="store_true"); s.set_defaults(f=cmd_lines)
    s = sub.add_parser("dedupe"); s.add_argument("files", nargs="+"); s.add_argument("--out", required=True)
    s.add_argument("--threshold", type=float, default=0.6); s.set_defaults(f=cmd_dedupe)
    s = sub.add_parser("tally"); s.add_argument("verdicts"); s.add_argument("--out", required=True)
    s.add_argument("--chains", default=None, help="folder of <id>.json pieces: turns on the quote check"); s.set_defaults(f=cmd_tally)
    s = sub.add_parser("stack"); s.add_argument("parser"); s.add_argument("--ending", default="close", choices=["close", "open"])
    s.add_argument("--chain", default=None, help="the draft itself: turns on the length gate and the trigger check")
    s.add_argument("--format", default="reel", choices=["reel", "post"])
    s.add_argument("--out"); s.set_defaults(f=cmd_stack)
    s = sub.add_parser("reader"); s.add_argument("files", nargs="+"); s.add_argument("--n", type=int, default=0); s.set_defaults(f=cmd_reader)
    s = sub.add_parser("render"); s.add_argument("chain"); s.add_argument("--format", default="reel", choices=["reel", "post"])
    s.add_argument("--out", required=True); s.set_defaults(f=cmd_render)
    s = sub.add_parser("seal"); s.add_argument("chain"); s.add_argument("--store", required=True); s.set_defaults(f=cmd_seal)
    s = sub.add_parser("reveal"); s.add_argument("token"); s.add_argument("i", type=int); s.add_argument("--store", required=True); s.set_defaults(f=cmd_reveal)
    a = ap.parse_args()
    a.f(a)


if __name__ == "__main__":
    main()
