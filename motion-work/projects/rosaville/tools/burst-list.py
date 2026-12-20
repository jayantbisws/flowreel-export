# Lists free Burst photos (alt text and file name) from a few category pages.
import re, sys, html, urllib.request

pages = sys.argv[1:]
seen = {}
for p in pages:
    for n in (1, 2):
        url = f"https://www.shopify.com/stock-photos/{p}" + (f"?page={n}" if n > 1 else "")
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            h = urllib.request.urlopen(req, timeout=25).read().decode("utf8", "replace")
        except Exception as e:
            print("--", p, n, e)
            break
        found = re.findall(r"burst\.shopifycdn\.com/photos/([\w-]+\.jpe?g)", h)
        new = [f for f in dict.fromkeys(found) if f not in seen]
        for f in new:
            seen[f] = p
        print(f"-- {p} {n}: {len(new)} new")
print(" ".join(seen))
