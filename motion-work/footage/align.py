"""Find which frame of a long video the first frame of a section is, and where the camera changes inside the section.
   python3 -I align.py <long> <section> <guess seconds>"""
import subprocess,sys
W,H=64,36;N=W*H
def frames(p,a=None,d=None,fast=False):
    r=subprocess.run(['ffmpeg','-v','error',*(['-ss',str(a)] if a is not None else []),*(['-t',str(d)] if d else []),*(['-ignore_editlist','1'] if fast else []),'-i',p,'-an','-vf',f'scale={W}:{H}:flags=area,format=gray','-fps_mode','passthrough','-f','rawvideo','-'],capture_output=True).stdout
    return [r[i:i+N] for i in range(0,len(r)-N+1,N)]
sad=lambda a,b:sum(abs(x-y) for x,y in zip(a,b))/N
L,S,g=sys.argv[1],sys.argv[2],float(sys.argv[3]);F=24000/1001
a0=g-12;big=frames(L,a0,75);small=frames(S,fast=True)
probe=[10,300,700,1100]
best=min(((sum(sad(small[p],big[p+o]) for p in probe)/len(probe),o) for o in range(0,len(big)-max(probe)-1)))
print('frames',len(big),len(small),'offset',best[1],'mismatch',round(best[0],2),'=> section frame 0 is about',round(a0+best[1]/F,3),'s')
cuts=[i for i in range(1,len(small)) if sad(small[i],small[i-1])>9]
print('camera changes at (long-video time):',[round(a0+(i+best[1])/F,2) for i in cuts])
