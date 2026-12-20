#!/usr/bin/env python3
"""writing-engine-math: turn agent measurements into per-line numbers, a tension chart and a rebuild list.

usage: measure.py --parser P.json --enum E.json --forecasts F1.json F2.json F3.json --matches M.json
                  --checks C1.json C2.json [--stakes S.json] [--out report.json] [--md report.md]

Every number here is computed from agent behaviour (point spreads, matches, 0-3 checks); nothing is a self-rated "score".
Inputs
  parser     loop-parser output: per line, closes[] and opens{id, question}
  enum       {"questions":[{"id","options":[...]}]}            ("other" is appended here)
  forecasts  each {"forecasts":[{"id","points":[...]}]}        ids may also be "LL@<line>" re-forecasts of the long loop
  matches    {"matches":[{"id","match"}]}                       which option the closing line actually gave
  checks     each {"checks":[{"i","planted","understood"}]}     two independent checkers
  stakes     {"Q1":2,...} fixed at planning (0-3); default 2
"""
import argparse, json, math

W = {"S": 0.35, "C": 0.30, "P": 0.20, "G": 0.15}


def load(p):
    return json.load(open(p))


def entropy_norm(ps):
    ps = [p for p in ps if p > 0]
    k = len(ps)
    if k <= 1:
        return 0.0
    h = -sum(p * math.log(p) for p in ps)
    return h


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--parser", required=True); ap.add_argument("--enum", required=True)
    ap.add_argument("--forecasts", nargs="+", required=True); ap.add_argument("--matches", required=True)
    ap.add_argument("--checks", nargs="+", required=True); ap.add_argument("--stakes")
    ap.add_argument("--long", help="id of the long-loop question (default: parser long_loop, else line 1 open)")
    ap.add_argument("--out"); ap.add_argument("--md")
    a = ap.parse_args()

    pj = load(a.parser)
    lines = sorted(pj["lines"], key=lambda l: l["i"])
    n = len(lines)
    opts = {q["id"]: q["options"] + ["other"] for q in load(a.enum)["questions"]}
    stakes = load(a.stakes) if a.stakes else {}

    # average point spreads across forecasters -> probability vector per question id
    acc = {}
    for fp in a.forecasts:
        for f in load(fp)["forecasts"]:
            pts = [max(0.0, float(x)) for x in f["points"]]
            s = sum(pts) or 1.0
            acc.setdefault(f["id"], []).append([x / s for x in pts])
    dist = {}
    for qid, vecs in acc.items():
        k = min(len(v) for v in vecs)
        dist[qid] = [sum(v[j] for v in vecs) / len(vecs) for j in range(k)]

    def qstats(qid):
        base = qid.split("@")[0]
        d = dist.get(qid)
        if not d:
            return None
        K = len(d)
        H = entropy_norm(d) / math.log(K) if K > 1 else 0.0
        p = max(d)
        other = d[-1]
        spec = 1.0 if (K - 1 >= 2 and other < 0.30) else 0.3
        return {"p": p, "H": H, "spec": spec, "other": other, "dist": d, "K": K}

    match = {m["id"]: m["match"] for m in load(a.matches)["matches"]}
    checks = {}
    for cp in a.checks:
        for c in load(cp)["checks"]:
            checks.setdefault(c["i"], []).append(c)

    w = lambda q: float(stakes.get(q, 2)) / 3.0
    long_id = a.long or pj.get("long_loop") or (lines[0].get("opens") or {}).get("id")
    long_stats0 = qstats(long_id) if long_id else None
    H0 = long_stats0["H"] if long_stats0 else 0.0
    # long-loop H at checkpoints (LL@t re-forecasts), linear interpolation between them
    ll_points = {1: H0}
    for qid in dist:
        if qid.startswith("LL@"):
            ll_points[int(qid.split("@")[1])] = qstats(qid)["H"]
    ll_keys = sorted(ll_points)

    def H_long(t):
        if t in ll_points:
            return ll_points[t]
        lo = max([k for k in ll_keys if k <= t], default=ll_keys[0])
        hi = min([k for k in ll_keys if k >= t], default=None)
        if hi is None or hi == lo:
            return ll_points[lo]
        return ll_points[lo] + (ll_points[hi] - ll_points[lo]) * (t - lo) / (hi - lo)

    held, age, rows = [], {}, []
    for idx, l in enumerate(lines):
        t = l["i"]
        last = idx == n - 1
        closes = l.get("closes") or []
        op = (l.get("opens") or {}).get("id") if (l.get("opens") or {}).get("question") else None
        # close payoff
        surps = []
        for q in closes:
            st = qstats(q)
            if st and q in match and 0 <= match[q] < len(st["dist"]):
                surps.append((1.0 - st["dist"][match[q]]) * w(q))
            if q in held:
                held.remove(q); age.pop(q, None)
        C = min(1.0, (sum(surps) / len(surps)) * (1 + 0.25 * (len(surps) - 1))) if surps else 0.0
        # new open
        P = 0.0
        if op:
            st = qstats(op)
            if st:
                P = st["H"] * st["spec"] * w(op)
            held.append(op); age[op] = 0
        for q in held:
            if q not in closes and q != op:
                age[q] = age.get(q, 0) + 1
        # suspense over held short loops (long loop scored by schedule instead)
        short = [q for q in held if q != long_id and qstats(q)]
        S = (sum(w(q) * 4 * qstats(q)["p"] * (1 - qstats(q)["p"]) for q in short) / sum(w(q) for q in short)) if short else 0.0
        # long-loop schedule: uncertainty should fall steadily toward the end
        G = 1.0 - abs(H_long(t) - H0 * (1 - (t - 1) / max(1, n - 1))) if long_id else 0.0
        # tension: everything held, weighted by stakes x uncertainty
        T = sum(w(q) * (qstats(q)["H"] if q != long_id else H_long(t)) for q in held if qstats(q))
        # gates
        cs = checks.get(t, [])
        planted_ok = (min(c.get("planted", 0) for c in cs) >= 2) if (cs and closes) else (not closes or not cs)
        understood_ok = all(c.get("understood", True) for c in cs) if cs else True
        depth_ok = len(held) <= 3
        stale = [q for q in held if age.get(q, 0) > 4 and q != long_id]
        empty = (not held) and not last
        gates = {"planted": planted_ok, "understood": understood_ok, "depth<=3": depth_ok,
                 "no_stale": not stale, "stack_not_empty": not empty}
        gate = all(gates.values())
        L = (W["S"] * S + W["C"] * C + W["P"] * P + W["G"] * G) if gate else 0.0
        rows.append({"i": t, "S": round(S, 2), "C": round(C, 2), "P": round(P, 2), "G": round(G, 2),
                     "T": round(T, 2), "L": round(L, 3), "held": list(held), "gates_failed": [k for k, v in gates.items() if not v]})

    # rebuild list: failed gates, or bottom third by L (line 1 judged on P only)
    # line 1 has nothing to pay off: judge it on its pull alone
    rest = sorted(rows[1:], key=lambda r: r["L"])
    order = rest or rows
    bottom = {r["i"] for r in rest[: max(1, (n - 1) // 3)]}
    if rows[0]["P"] < 0.4:
        bottom.add(rows[0]["i"])
    rebuild = [r["i"] for r in rows if r["gates_failed"] or r["i"] in bottom]
    summary = {"mean_L": round(sum(r["L"] for r in rows) / n, 3), "min_S_mid": round(min([r["S"] for r in rows[1:-1]] or [0]), 2),
               "long_loop": long_id, "H_long_start": round(H0, 2), "H_long_end": round(H_long(lines[-1]["i"]), 2),
               "rebuild": rebuild, "weakest": order[0]["i"]}
    out = {"lines": rows, "summary": summary}
    if a.out:
        json.dump(out, open(a.out, "w"), indent=2)

    # markdown report with an ASCII tension chart
    md = ["| # | S suspense | C payoff | P pull | G long loop | T tension | L | gates failed |", "|---|---|---|---|---|---|---|---|"]
    for r in rows:
        md.append(f"| {r['i']} | {r['S']} | {r['C']} | {r['P']} | {r['G']} | {r['T']} | **{r['L']}** | {', '.join(r['gates_failed']) or '—'} |")
    md.append("\nTension by line (each # = 0.1):\n```")
    for r in rows:
        md.append(f"{r['i']:>2} {'#' * int(round(r['T'] * 10)):<30} {r['T']}")
    md.append("```")
    md.append(f"\nMean L {summary['mean_L']} | weakest line {summary['weakest']} | rebuild {summary['rebuild']} | "
              f"long loop uncertainty {summary['H_long_start']} -> {summary['H_long_end']}")
    md.append("\nRead these numbers relative to other drafts of the same piece, never as absolute grades.")
    text = "\n".join(md)
    if a.md:
        open(a.md, "w").write(text + "\n")
    print(text)


if __name__ == "__main__":
    main()
