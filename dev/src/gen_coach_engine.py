# Copies the profit coach engine (nf126Build) from r126.js into the email function, so emails and the app agree.
import os, re
HERE = os.path.dirname(os.path.abspath(__file__))
s = open(os.path.join(HERE, 'r126.js'), encoding='utf-8').read()
def grab(start):
    i = s.index(start); j = s.index('{', i); d = 0
    for k in range(j, len(s)):
        if s[k] == '{': d += 1
        elif s[k] == '}':
            d -= 1
            if d == 0: return s[i:k + 1]
    raise SystemExit('unbalanced ' + start)
helpers = '\n'.join(line for line in s.splitlines() if re.match(r'^const nf126(E|P|Pc|J) = ', line))
r5 = grab('function nf126R5(')
build = grab('function nf126Build(')
lab = [l for l in s.splitlines() if l.startswith('const NF126_LABOR = ')][0]
opsf = grab('function nf126Ops(')
out = '// GENERATED from dev/src/r126.js by gen_coach_engine.py. Do not edit here.\n' + helpers + '\n' + r5 + '\n' + lab + '\n' + opsf + '\n' + build + '\nexport { nf126Build, nf126P, nf126Pc };\n'
dst = os.path.join(HERE, '..', '..', 'supabase', 'functions', 'coach-mail', 'engine.js')
open(dst, 'w', encoding='utf-8').write(out)
print('engine', len(out))
