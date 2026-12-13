# word timings for v10..v13: map script tokens onto the *speech-active* time of each take (silencedetect).
import json,subprocess,re
SP='/tmp/claude-0/s/592827980890/scratchpad'
scripts=json.load(open('scripts4.json')); out={}
def dur(p): return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p]))
def active(p,d):
    r=subprocess.run(['ffmpeg','-nostats','-i',p,'-af','silencedetect=noise=-38dB:d=0.14','-f','null','-'],capture_output=True,text=True).stderr
    sil=[];s=None
    for l in r.splitlines():
        m=re.search(r'silence_start: ([\d.]+)',l)
        if m: s=float(m.group(1))
        m=re.search(r'silence_end: ([\d.]+)',l)
        if m and s is not None: sil.append((max(0,s),float(m.group(1)))); s=None
    if s is not None: sil.append((s,d))
    segs=[];c=0
    for a,b in sil:
        if a>c: segs.append((c,a))
        c=b
    if c<d: segs.append((c,d))
    segs=[(a,b) for a,b in segs if b-a>0.04]
    return segs or [(0,d)]
for v in scripts:
    n=v[1:]; durs=[];words=[]
    for k,line in enumerate(scripts[v]):
        p=f'{SP}/vo4/{n}{k:02d}.mp3'; d=dur(p); segs=active(p,d); tot=sum(b-a for a,b in segs)
        def tat(r):
            x=r*tot
            for a,b in segs:
                if x<=b-a: return a+x
                x-=b-a
            return segs[-1][1]
        toks=[x for x in line.replace('...','…').split() if x not in (':','?','…','-')]
        L=sum(len(x) for x in toks); c=0; sw=[]
        for x in toks:
            s=tat(c/L); e=tat((c+len(x))/L); c+=len(x)
            sw.append([x.strip(',.!?:'),round(s,2),round(e,2)])
        durs.append(round(d,3)); words.append(sw)
    out[v]={'durs':durs,'words':words}
json.dump(out,open('data4.json','w'),ensure_ascii=False)
for v in out: print(v,out[v]['durs'],round(sum(out[v]['durs']),1))
