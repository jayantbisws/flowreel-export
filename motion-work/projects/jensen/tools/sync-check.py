# For a few film moments: which source frame looks most like our extracted frame, and is it the one whose sound we use?
import subprocess,json,re
K=[(384.70,387.87),(390.40,407.98),(408.42,415.55),(415.85,419.95),(420.55,436.78)]
SRC='/home/jb/motion-work/footage/7ARBJQn6QkM/pod-1080.mp4'; D='/home/jb/motion-work/projects/jensen/film/time-machine/footage/'
CROP={'jensen':'690:1080:690:0','cleo':'690:1080:180:0','wide':'1920:1080:0:0'}
SP=[(0,'cleo'),(77,'wide'),(190,'jensen'),(357,'cleo'),(447,'wide'),(531,'jensen'),(670,'jensen'),(768,'jensen'),(1123,'jensen')]
def src(t):
    for a,b in K:
        if t<b-a: return a+t
        t-=b-a
W,H=96,96
def raw(a): return subprocess.run(['ffmpeg','-v','error',*a,'-f','rawvideo','-pix_fmt','gray','-'],capture_output=True).stdout
import os
first=min(int(f[:5]) for f in os.listdir(D) if f.endswith('.jpg'))
for f in (30,60,120,230,300,400,470,560,640,700,750,790,1130,1150):
    shot=[s for a,s in SP if a<=f][-1]; T=src((f+.5)/24); n=9; R=24000/1001
    a=raw(['-i',f'{D}{f+0:05d}.jpg','-vf',f'scale={W}:{H}','-frames:v','1'])
    t0=T-(n//2+.5)/R
    b=raw(['-ss',f'{t0:.4f}','-i',SRC,'-vf',f'crop={CROP[shot]},scale={W}:{H}','-frames:v',str(n)]); N=W*H
    d=[sum(abs(x-y) for x,y in zip(a,b[i*N:(i+1)*N]))/N for i in range(len(b)//N)]
    i=d.index(min(d)); print(f'frame {f} {shot}: best match {i-n//2:+d} frames (diff {d[i]:.2f}; at 0: {d[n//2]:.2f}; spread {max(d):.2f})')
print('first file number',first)
