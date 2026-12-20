"""Cut speech clips from a long video by a list of kept stretches. Each cut point moves to the quietest spot nearby.
   python3 -I cut.py <video> <clips.json> <out folder>"""
import json,subprocess,sys,math,struct,os
V,J,O=sys.argv[1:4]; SR=16000
def audio(a,d): return struct.unpack(f'<{(n:=len(b:=subprocess.run(["ffmpeg","-v","error","-ss",str(a),"-t",str(d),"-i",V,"-vn","-ac","1","-ar",str(SR),"-f","s16le","-"],capture_output=True).stdout)//2)}h',b[:n*2])
def db(x): return 20*math.log10(max(1,math.sqrt(sum(v*v for v in x)/max(1,len(x))))/32768)
def snap(t,r=0.1):
    a=audio(t-r-0.02,2*r+0.04); w=int(.03*SR); best=min(((db(a[i:i+w]),abs(i+w/2-len(a)/2),i) for i in range(0,len(a)-w,SR//200)),key=lambda q:(round(q[0]/2),q[1]))
    return round(t-r-0.02+(best[2]+w/2)/SR,3),round(best[0],1)
for c in json.load(open(J)):
    segs=[];bad=[]
    for a,b in c['keep']:
        (a2,da),(b2,dbb)=snap(a),snap(b); segs.append([a2,b2])
        bad+=[f'{t}:{d}dB' for t,d in((a2,da),(b2,dbb)) if d>-38]
    c['cut']=segs; n=len(segs); L=sum(b-a for a,b in segs); t0=segs[0][0]-2; f=[]
    for i,(a,b) in enumerate(segs):
        f.append(f'[0:v]trim={a-t0:.3f}:{b-t0:.3f},setpts=PTS-STARTPTS[v{i}];[0:a]atrim={a-t0:.3f}:{b-t0:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.012,afade=t=out:st={b-a-.012:.3f}:d=0.012[a{i}]')
    f.append(''.join(f'[v{i}][a{i}]' for i in range(n))+f'concat=n={n}:v=1:a=1[v][a];[v]scale=960:-2[o]')
    out=f"{O}/{c['id']}.mp4"
    subprocess.run(['ffmpeg','-v','error','-y','-ss',str(t0),'-t',str(segs[-1][1]-t0+1),'-i',V,'-filter_complex',';'.join(f),'-map','[o]','-map','[a]','-c:v','libx264','-crf','24','-preset','veryfast','-c:a','aac','-b:a','128k','-movflags','+faststart',out],check=True)
    c['seconds']=round(L,2); print(c['id'],f'{L:.1f}s',f'{n} pieces','loud cut points:',bad or 'none')
