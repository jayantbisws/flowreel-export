# where can a fresh passage be put in? It must sound like the spot it leaves and like the spot it returns to.
import sys, subprocess, numpy as np
SR=11025
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','candidates/ss3.opus','-ac','1','-ar',str(SR),'-f','f32le','-'],stdout=subprocess.PIPE).stdout,np.float32)
hop=SR//20; N=int(.3*SR); win=np.hanning(N); fr=np.fft.rfftfreq(N*4,1/SR)
F=[]
B=np.zeros((52,len(fr)))
for i,m in enumerate(range(40,92)):
    f=440*2**((m-69)/12); B[i]=np.exp(-((fr-f)/(f*.02+1.5))**2)
for i in range(0,len(x)-N,hop): F.append(B@np.abs(np.fft.rfft(x[i:i+N]*win,N*4)))
F=np.array(F); E=20*np.log10(np.linalg.norm(F,axis=1)+1e-9); U=F/(np.linalg.norm(F,axis=1,keepdims=True)+1e-9)
ch=np.zeros((len(F),12))
for i,m in enumerate(range(40,92)): ch[:,m%12]+=F[:,i]
C=ch/(np.linalg.norm(ch,axis=1,keepdims=True)+1e-9)
def sim(leave,enter): # frames: before the join from `leave`, after it from `enter`
    k=6
    return .5*(U[leave]@U[enter])+.25*(C[leave-k]@C[enter-k])+.25*(C[leave+k]@C[enter+k])-.015*abs(E[leave-k]-E[enter])
T=lambda i:i/20
res=[]
lo,hi=int(402.2*20),int(405.2*20)
for A in range(lo,hi):
    s1=np.array([sim(A,p) if 10<p<len(F)-10 else -9 for p in range(len(F))])
    s2=np.array([sim(p,A) if 10<p<len(F)-10 else -9 for p in range(len(F))])
    for D in range(int(7.6*20),int(11*20)):
        m=np.minimum(s1[:-D],s2[D:]); m[int(370*20):]=-9
        for p in np.argsort(-m)[:3]: res.append((m[p],T(A),T(p),D/20,s1[p],s2[p+D],E[p:p+D].mean(),E[p:p+D].max()))
res.sort(reverse=True); seen=[]
for r in res:
    if any(abs(r[2]-s[2])<.25 and abs(r[3]-s[3])<.25 for s in seen): continue
    seen.append(r); print('score %.3f  at %.2f  passage %.2f + %.2f s  in %.2f out %.2f  loudness mean %.0f max %.0f'%r)
    if len(seen)>16: break
print('around', E[lo-100:lo].mean(), E[hi:hi+100].mean())
