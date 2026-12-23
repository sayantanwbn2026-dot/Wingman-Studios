"""An independent listener: a beat tracker that has never seen the score, and onsets against the grid."""
import numpy as np, librosa, os
H=os.path.dirname(os.path.abspath(__file__)); y,sr=librosa.load(os.path.join(H,'score.wav'),sr=48000,mono=True)
o=librosa.onset.onset_strength(y=y,sr=sr,hop_length=240); tp,bt=librosa.beat.beat_track(onset_envelope=o,sr=sr,hop_length=240,units='time'); d=bt-np.round(bt*2)/2; print('tempo %.2f BPM, %d beats found, offset from grid median %+.1f ms, spread %.1f ms'%(np.atleast_1d(tp)[0],len(bt),1000*np.median(d),1000*np.std(d)))
# rise of energy above 150 Hz in 1 ms steps, looked for near every beat
from scipy.signal import butter,sosfiltfilt; e=sosfiltfilt(butter(2,150,'highpass',fs=sr,output='sos'),y)**2; m=e.reshape(-1,48).sum(1); c=np.convolve(m,np.ones(6)/6,'full')[:len(m)]; out=[]
for b in range(40):
    k=b*500; w=range(max(0,k-60),k+90); pre=np.array([np.log10(1e-6+c[i+6]) - np.log10(1e-6+c[max(0,i-1)]) if i+6<len(c) else 0 for i in w]); out.append(list(w)[int(pre.argmax())]-k)
print('strongest attack relative to each beat (ms):',out)
import json; S=(y.reshape(-1,2400)**2).mean(1); print('last 100 ms rms %.1f dB, last sample %.6f'%(10*np.log10((y[-4800:]**2).mean()+1e-12),y[-1]))
L,Rr=librosa.load(os.path.join(H,'score.wav'),sr=48000,mono=False)[0]; 
for p,q in ((20,120),(120,500),(500,2000),(2000,8000),(8000,16000)): s=butter(3,(p,q),'bandpass',fs=sr,output='sos'); a,b=sosfiltfilt(s,L),sosfiltfilt(s,Rr); print('%5d-%-5d corr %.2f'%(p,q,np.corrcoef(a,b)[0,1]),end='  ')
print()
