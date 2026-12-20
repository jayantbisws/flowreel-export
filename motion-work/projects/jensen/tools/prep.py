"""Clip 1, "time machine": cut the voice, time every word on the new timeline, and pull the 4K frames the film needs.
   python3 -I prep.py [sound|frames|proxy|all]"""
import json,math,os,struct,subprocess,sys
SRC='/home/jb/motion-work/footage/7ARBJQn6QkM';OUT='/home/jb/motion-work/projects/jensen/film/time-machine'
LONG,SEC=f'{SRC}/pod-1080.mp4',f'{SRC}/clip1-4k.mp4'
FPS,SF=24,24000/1001
SEC0=370.037+158/SF                       # time in the long video of the section's frame 0 (align.py)
# what is kept, in seconds of the long video. Every edge lies in a silence. Nothing is reordered.
KEEP=[(384.70,387.87),(390.40,407.98),(408.42,415.55),(415.85,419.95),(420.55,436.78)]
TAIL=1.75                                 # picture held after the last word
SIL=[(384.27,384.81),(386.60,386.88),(387.95,388.25),(389.93,390.53),(392.24,392.84),(394.89,395.37),(396.57,396.82),(399.33,399.68),(401.22,401.50),(402.17,402.52),(403.24,403.51),(404.71,404.95),(405.76,406.14),(407.65,408.62),(409.49,410.03),(411.51,411.94),(415.37,415.97),(419.64,420.65),(421.97,422.40),(435.04,435.46),(436.51,437.12)]
# camera shots that are used: start, end (long video), name. The channel's own inserts are left out.
SHOTS=[(384.70,387.87,'cleo'),(390.19,395.11,'wide'),(395.11,402.07,'jensen'),(402.07,405.83,'cleo'),(405.83,409.79,'wide'),(409.79,422.06,'jensen'),(435.34,436.58,'jensen')]
CROP={'jensen':(780,0,2640,2160,2346,1920),'cleo':(40,0,2200,2160,1956,1920),'wide':(2200,0,1640,2160,1458,1920)}  # x y w h in 4K, then the stored size
FIX={'gpus':'GPUs','invidious':"NVIDIA's",'city':'city','i':'I'}
starts=[];t=0
for a,b in KEEP: starts.append(t);t+=b-a
TALK=t;TOTAL=round((t+TAIL)*FPS)/FPS
def film(s):
    for (a,b),o in zip(KEEP,starts):
        if a<=s<b: return o+s-a
def run(*a): subprocess.run(a,check=True)
def words():
    W=[(s,w) for s,w in json.load(open(f'{SRC}/words.json')) if 384.6<s<436.9];out=[]
    for s,w in W:
        for a,b in SIL:
            if a-0.12<s<b: s=b
        f=film(s)
        if f is None or w in('uh','um') or w=='yeah': continue
        w=FIX.get(w.lower(),w)
        if w=='Virtual': w='virtual'
        if w=='City': w='city'
        if out and out[-1][1]==w: out[-1]=(out[-1][0],w);continue
        out.append((round(f,3),w))
    i=next(i for i,(a,b) in enumerate(out) if b=='this' and a>28); out.insert(i+1,(round(out[i][0]+.17,3),'is')) # in the hand-made transcript, missed by the automatic one
    return out
def spans():
    S=[];N=round(TOTAL*FPS)
    for f in range(N):
        tt=f/FPS;src=None
        for k,((a,b),o) in enumerate(zip(KEEP,starts)):
            if o-1e-6<=tt<o+b-a-1e-6: src,cut=a+tt-o,k
        shot=next((s for s in SHOTS if src is not None and s[0]-1e-6<=src<s[1]),None)
        if shot is None: continue
        if S and S[-1]['shot']==shot[2] and S[-1]['to']==f and S[-1]['cut']==cut: S[-1]['to']=f+1
        else: S.append({'from':f,'to':f+1,'shot':shot[2],'src':round((src-SEC0)*SF),'cut':cut})
    return S
def level():
    """How loud the voice is in every frame, 0 to 1, softly falling."""
    b=subprocess.run(['ffmpeg','-v','error','-i',f'{OUT}/voice.wav','-ac','1','-ar','12000','-f','s16le','-'],capture_output=True).stdout;x=struct.unpack(f'<{len(b)//2}h',b);n=12000//FPS;o=[];v=0
    for f in range(round(TOTAL*FPS)):
        q=x[f*n:(f+1)*n] or [0];r=math.sqrt(sum(a*a for a in q)/len(q))/32768;d=20*math.log10(max(r,1e-5));u=min(1,max(0,(d+46)/30));v=max(u,v*0.72);o.append(round(v,2))
    return o
def meta():
    S=spans();os.makedirs(OUT,exist_ok=True)
    foot={'fps':FPS,'frames':round(TOTAL*FPS),'width':3840,'height':2160,'dir':'footage','proxy':'proxy.mp4','spans':[{**{k:s[k] for k in('from','to','shot')},'box':CROP[s['shot']][:4]} for s in S]}
    open(f'{OUT}/clip.js','w').write('// Made by tools/prep.py: the cut, the footage it needs and when every word is said (film seconds).\nexport const TALK_END = %.3f, TOTAL = %.5f, JOINS = %s;\nexport const FOOTAGE = %s;\nexport const WORDS = %s;\nexport const LEVEL = %s;\n'%(TALK,TOTAL,json.dumps([round(x,3) for x in starts[1:]]),json.dumps(foot),json.dumps(words()),json.dumps(level())))
    print('film',TOTAL,'s, talk ends',round(TALK,2),'joins',[round(x,2) for x in starts[1:]]);print([(s['from'],s['to'],s['shot'],s['src']) for s in S]);print(' '.join(f'{a}:{b}' for a,b in words()));return S
def sound():
    f=[];n=len(KEEP)
    for i,(a,b) in enumerate(KEEP): f.append(f'[0:a]atrim={a-380:.3f}:{b-380:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.015,afade=t=out:st={b-a-.02:.3f}:d=0.02[a{i}]')
    f.append(''.join(f'[a{i}]' for i in range(n))+f'concat=n={n}:v=0:a=1,highpass=f=70,apad=whole_dur={TOTAL:.4f}[o]')
    run('ffmpeg','-v','error','-y','-ss','380','-t','60','-i',LONG,'-filter_complex',';'.join(f),'-map','[o]','-ar','48000','-ac','2','-c:a','pcm_s16le',f'{OUT}/voice.wav')
def frames(S):
    d=f'{OUT}/footage';os.makedirs(d,exist_ok=True)
    for x in os.listdir(d): os.remove(f'{d}/{x}')
    for s in S: # one shot at a time: decoding them all at once needs more memory than this machine has
        x,y,w,h,W,H=CROP[s['shot']];n=s['to']-s['from']
        run('ffmpeg','-v','error','-y','-threads','2','-ignore_editlist','1','-i',SEC,'-vf',f"trim=start_frame={s['src']}:end_frame={s['src']+n},setpts=PTS-STARTPTS,crop={w}:{h}:{x}:{y},scale={W}:{H}:flags=lanczos",'-frames:v',str(n),'-fps_mode','passthrough','-q:v','3','-pix_fmt','yuvj420p','-color_range','pc','-start_number',str(s['from']),f'{d}/%05d.jpg')
    have={int(x[:5]) for x in os.listdir(d)};need={k for s in S for k in range(s['from'],s['to'])};print('frames',len(have),'missing',sorted(need-have)[:9],'extra',sorted(have-need)[:9],round(sum(os.path.getsize(f'{d}/{x}') for x in os.listdir(d))/1e6),'MB')
def proxy(S):
    """A small video with the whole timeline for the storyboard page. Where there is no talk footage it is black."""
    N=round(TOTAL*FPS);f=[f'[0:v]split={len(S)}'+''.join(f'[s{i}]' for i in range(len(S)))];parts=[];at=0
    for i,s in enumerate(S):
        if s['from']>at: f.append(f'color=black:s=1280x720:r={FPS},trim=end_frame={s["from"]-at},setpts=N/{FPS}/TB,setsar=1,format=yuv420p[g{i}]');parts.append(f'[g{i}]')
        f.append(f"[s{i}]trim=start_frame={s['src']}:end_frame={s['src']+s['to']-s['from']},setpts=N/{FPS}/TB,scale=1280:720,setsar=1,format=yuv420p[o{i}]");parts.append(f'[o{i}]');at=s['to']
    f.append(''.join(parts)+f'concat=n={len(parts)}:v=1:a=0,tpad=stop_mode=clone:stop={N-at},fps={FPS}[v]')
    run('ffmpeg','-v','error','-y','-ignore_editlist','1','-i',SEC,'-filter_complex',';'.join(f),'-map','[v]','-c:v','libx264','-preset','veryfast','-crf','25','-g','12','-pix_fmt','yuv420p','-movflags','+faststart',f'{OUT}/proxy.mp4')
    print('proxy',round(os.path.getsize(f'{OUT}/proxy.mp4')/1e6,1),'MB')
what=sys.argv[1] if len(sys.argv)>1 else 'meta';S=meta()
if what in('sound','all'): sound()
if what in('frames','all'): frames(S)
if what in('proxy','all'): proxy(S)
