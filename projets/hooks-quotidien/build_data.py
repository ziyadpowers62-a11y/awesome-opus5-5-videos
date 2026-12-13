import json,subprocess,sys
SP='/tmp/claude-0/s/592827980890/scratchpad'
scripts=json.load(open('scripts.json')); wt=json.load(open(SP+'/wt.json'))
out={}
for v in ['v1','v2','v3']:
    durs=[];words=[]
    for k,line in enumerate(scripts[v]):
        key=f"{v[1]}{k:02d}"
        d=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'{SP}/vo/{key}.mp3']))
        ws=wt[key]
        # whisper char timeline
        tot=sum(w[2] for w in ws); pts=[];c=0
        for s,e,n in ws: pts.append((c/tot,s,(c+n)/tot,e)); c+=n
        def tat(r):
            for a,s,b,e in pts:
                if r<=b: return s+(e-s)*((r-a)/max(b-a,1e-6))
            return pts[-1][3]
        toks=line.replace('...','…').split()
        toks=[x for x in toks if x not in (':','?','…','-')]
        L=sum(len(x) for x in toks);c=0;sw=[]
        for x in toks:
            s=tat(c/L); e=tat((c+len(x))/L); c+=len(x)
            sw.append([x.strip(',.'),round(s,2),round(e,2)])
        # last whisper end as true speech end
        durs.append(round(max(d, ws[-1][1]+.05),3)); words.append(sw)
    out[v]={'durs':durs,'words':words}
json.dump(out,open('data.json','w'),ensure_ascii=False)
for v in out: print(v, out[v]['durs'], round(sum(out[v]['durs']),1))
