import json,subprocess,sys
SP='/tmp/claude-0/s/592827980890/scratchpad'
v=sys.argv[1]; n=int(v[1])
tl=json.load(open(f'{SP}/out/{v}.mp4.timeline.json')); st=tl['starts']; T=tl['total']
nl=len(st); sfx=f'{SP}/sfx{"" if n==1 else n}'.replace('sfx','sfx') if False else f'{SP}/sfx{n}'
music=f'{SP}/vo/m{n}.mp3'
ins=[]; flt=[]; lab=[]
def add(path,at,vol,extra=''):
    i=len(ins)//2; ins.extend(['-i',path]); ms=int(at*1000)
    flt.append(f'[{i}:a]aresample=48000,aformat=channel_layouts=stereo,volume={vol}{extra},adelay={ms}|{ms}[a{i}]'); return f'[a{i}]'
vo=[add(f'{SP}/vo/{n}{k:02d}.mp3',st[k]+.05,1.6) for k in range(nl)]
fx=[add(f'{sfx}/impact.mp3',0,.9)]
for k in range(1,nl): fx.append(add(f'{sfx}/whoosh.mp3',max(0,st[k]-.25),.35))
for k in range(1,nl): fx.append(add(f'{sfx}/pop.mp3',st[k]+.35,.25))
out_hit={1:st[-1]+2.4,2:st[-1]+.2,3:st[-1]+1.6}[n]
fx.append(add(f'{sfx}/impact.mp3',out_hit,.55))
if n==1: fx.append(add(f'{sfx}/tick.mp3',st[3],.35,f',atrim=0:{st[5]-st[3]},afade=t=out:st={st[5]-st[3]-0.4}:d=0.4'))
if n==3: fx.append(add(f'{sfx}/tick.mp3',0,.22,f',atrim=0:{st[6]},afade=t=out:st={st[6]-0.5}:d=0.5'))
mi=len(ins)//2; ins.extend(['-i',music])
flt.append(f'[{mi}:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{T},volume=0.32,afade=t=in:d=0.4,afade=t=out:st={T-1.8}:d=1.8[mus]')
flt.append(f'{"".join(vo)}amix=inputs={len(vo)}:normalize=0,apad=whole_dur={T},asplit=2[vox][sc]')
flt.append('[mus][sc]sidechaincompress=threshold=0.04:ratio=6:attack=20:release=350[musd]')
flt.append(f'[vox][musd]{"".join(fx)}amix=inputs={2+len(fx)}:normalize=0,apad=whole_dur={T},atrim=0:{T},loudnorm=I=-14:TP=-1.2:LRA=9[out]')
cmd=['ffmpeg','-y','-loglevel','error','-i',f'{SP}/out/{v}.mp4']+ins+['-filter_complex',';'.join(flt).replace('[0:','[X:')]
# shift input indices by 1 (video is input 0)
fc=';'.join(flt)
import re
fc=re.sub(r'\[(\d+):a\]',lambda m:f'[{int(m.group(1))+1}:a]',fc)
cmd=['ffmpeg','-y','-loglevel','error','-i',f'{SP}/out/{v}.mp4']+ins+['-filter_complex',fc,'-map','0:v','-map','[out]','-c:v','copy','-c:a','aac','-b:a','192k','-ar','48000','-movflags','+faststart','-t',str(T),f'{SP}/out/{v}_final.mp4']
subprocess.run(cmd,check=True); print('ok',v,T)
