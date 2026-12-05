#!/usr/bin/env python3
"""Make a new EduNova private link that works for N days.
Usage:  python3 tools/new_link.py 30 ["note"]
Adds the link's hash to functions/links.js and prints the link. Commit and push, and Cloudflare publishes it in about a minute.
To stop a link early, delete its line from functions/links.js and push."""
import sys, secrets, hashlib, datetime, re, pathlib
days = int(sys.argv[1]) if len(sys.argv) > 1 else 30
note = sys.argv[2] if len(sys.argv) > 2 else f"{days} days"
code = re.sub(r'[^A-Za-z0-9]', 'x', secrets.token_urlsafe(12))
h = hashlib.sha256(code.encode()).hexdigest()
riyadh = datetime.timezone(datetime.timedelta(hours=3))
until = (datetime.datetime.now(riyadh) + datetime.timedelta(days=days)).replace(hour=23, minute=59, second=59, microsecond=0)
p = pathlib.Path(__file__).resolve().parent.parent / "functions" / "links.js"
s = p.read_text()
line = f'  {{ hash: "{h}", until: "{until.isoformat()}", note: "{note}" }},\n'
s = s.replace("];", line + "];", 1)
p.write_text(s)
print(f"https://edunova-emi.pages.dev/{code}\nworks until {until:%d %b %Y, 23:59} (Riyadh time)")
