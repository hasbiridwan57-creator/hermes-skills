#!/usr/bin/env python3
# konten-animasi-by-screenrecordid - dibuat oleh Hendry Dwi Agusman
# Musik sintetis dan efek suara buatan kode.
# python suara.py <durasi> <start1,start2,...> <folder_out> [kejadian.json]
import sys,math,wave,struct,random,json
D=float(sys.argv[1]);ST=[float(x) for x in sys.argv[2].split(',') if x];out=sys.argv[3].rstrip('/')
EV=json.load(open(sys.argv[4])) if len(sys.argv)>4 else []
R=32000;N=int(D*R);rg=random.Random(7);P=2*math.pi
def simpan(nama,buf):
    w=wave.open(out+'/'+nama,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(R)
    w.writeframes(b''.join(struct.pack('<h',int(max(-1,min(1,v))*32000)) for v in buf));w.close()
# musik: pad 4 akor berulang, tiap akor 4 dtk
AK=[(220,277.18,329.63),(196,246.94,293.66),(174.61,220,261.63),(196,246.94,329.63)]
m=[0.0]*N
for i in range(N):
    t=i/R;k=int(t//4)%4;u=(t%4)/4;env=min(1,u*6)*min(1,(1-u)*6)
    v=sum(math.sin(P*f*t)+.4*math.sin(2*P*f*t) for f in AK[k])/4.2
    m[i]=v*env*.5*min(1,t/1.5)*min(1,(D-t)/2)
simpan('musik-sintetis.wav',m)
s=[0.0]*N
def nada(t,f0,f1,d,g,kotak=False):
    a=int(t*R);ph=0.0
    for j in range(int(d*R)):
        if 0<=a+j<N:
            p=j/(d*R);ph+=P*(f0+(f1-f0)*p)/R;v=math.sin(ph)
            if kotak:v=(1 if v>0 else -1)*.5
            s[a+j]+=v*(1-p)**2*g
def bising(t,d,g,k0=.3,k1=.3,naik=False):
    a=int(t*R);lp=0.0
    for j in range(int(d*R)):
        if 0<=a+j<N:
            p=j/(d*R);lp+=(rg.uniform(-1,1)-lp)*(k0+(k1-k0)*p)
            s[a+j]+=lp*g*(math.sin(math.pi*p)**2 if naik else (1-p)**2)
B={'desis':lambda t:bising(t-.15,.35,.6,.05,.4,True),
   'pop':lambda t:nada(t,620,280,.1,.3),
   'ketuk':lambda t:(nada(t,820,820,.06,.2),bising(t,.02,.2,.8,.8)),
   'gores':lambda t:[bising(t+x*.05,.05,.12,.6,.6,True) for x in range(8)],
   'cap':lambda t:(nada(t,130,42,.26,.5),bising(t,.06,.3,.2,.2)),
   'benar':lambda t:(nada(t,1046.5,1046.5,.9,.16),nada(t+.09,1568,1568,.9,.14)),
   'salah':lambda t:(nada(t,220,220,.14,.14,True),nada(t+.16,174.6,174.6,.24,.14,True)),
   'puncak':lambda t:(nada(t,130,42,.3,.55),bising(t,.6,.25,.15,.03),[nada(t,f,f,1.6,.07) for f in (220,329.63,440,523.25)])}
if EV:
    for e in EV:
        if e.get('jenis') in B: B[e['jenis']](float(e['t']))
else:
    for st in ST[1:]: B['desis'](st);B['ketuk'](st+.35)
simpan('sfx-sintetis.wav',s)
