import shutil, os
from mark import svg
D="/Users/phenn/Documents/Lux Path Studios site/docs"
OUT="/private/tmp/claude-501/s/196508116987/scratchpad/concepts"
BLUE=('<svg viewBox="0 0 110 110" aria-hidden="true" focusable="false" fill="none" stroke="#8DBFD6" stroke-width="1.2" stroke-opacity=".7">'
 '<rect x="15" y="15" width="80" height="80" rx="8" stroke-dasharray="4 4"/><path d="M15 15l80 80M95 15l-80 80"/>'
 '<circle cx="55" cy="55" r="22"/><path d="M55 5v14M55 91v14M5 55h14M91 55h14"/>'
 '<path d="M55 41l3.5 10.5L69 55l-10.5 3.5L55 69l-3.5-10.5L41 55l10.5-3.5z" fill="#FFD467" stroke="none"/></svg>')
subs={"{{MARK_NIGHT}}":svg("night"),"{{MARK_ANIM_PAPER}}":svg("paper",animate=True),"{{BLUEPRINT}}":BLUE}
assets={1:["logo-dark.png","logo-animation-poster.jpg","logo-animation.mp4"],2:["logo-dark.png","logo-light.png"],3:["logo-dark.png"]}
for n in (1,2,3):
    d=f"{OUT}/concept-{n}"; os.makedirs(d+"/images",exist_ok=True)
    s=open(f"c{n}.html").read()
    for k,v in subs.items(): s=s.replace(k,v)
    assert "{{" not in s
    open(d+"/index.html","w").write(s)
    for a in assets[n]: shutil.copy2(f"{D}/{a}",d)
    for f in os.listdir(D+"/images"): shutil.copy2(f"{D}/images/{f}",d+"/images")
print("built")
