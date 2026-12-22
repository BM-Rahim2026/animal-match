"""Generate four original, gentle cartoon animal-call approximations.
No external recordings, libraries, or model services are used.
Requires Python 3 and ffmpeg to encode the MP3 assets.
"""
import math
import random
import struct
import subprocess
import tempfile
import wave
from pathlib import Path

RATE = 22050
OUT = Path(__file__).resolve().parents[1] / "audio" / "safari"
OUT.mkdir(parents=True, exist_ok=True)

def synth(name, segments):
    rng = random.Random(name)
    duration = max(start+length for start,length,*_ in segments)+0.10
    samples = [0.0]*int(RATE*duration)
    for start,length,curve,formants,rough,noise in segments:
        phase=0.0
        low=0.0
        count=int(length*RATE)
        for i in range(count):
            x=i/max(1,count-1)
            pitch=curve(x)
            phase+=2*math.pi*pitch/RATE
            # Smooth envelope with gentle attack and release.
            envelope=min(1,x*24,(1-x)*7)**0.8
            signal=0.0
            for k in range(1,15):
                freq=pitch*k
                resonance=sum(math.exp(-((freq-center)/width)**2)*weight for center,width,weight in formants)
                signal+=math.sin(k*phase+(rough*math.sin(phase*.47)*k))*(.10/k+resonance/(k**.38))
            low=low*.30+rng.uniform(-1,1)*.70
            signal=signal*(.82+.18*math.sin(2*math.pi*x*3))+noise*low
            idx=int(start*RATE)+i
            samples[idx]+=math.tanh(signal*.65)*envelope
    peak=max(abs(v) for v in samples) or 1
    # Keep playback comfortable, no harsh peaks.
    with tempfile.TemporaryDirectory() as tmp:
        raw=Path(tmp)/"effect.wav"
        with wave.open(str(raw),"wb") as f:
            f.setnchannels(1);f.setsampwidth(2);f.setframerate(RATE)
            f.writeframes(b"".join(struct.pack("<h",round(v/peak*13000)) for v in samples))
        subprocess.run(["ffmpeg","-hide_banner","-loglevel","error","-y","-i",str(raw),"-codec:a","libmp3lame","-b:a","48k",str(OUT/(name+".mp3"))],check=True)

bark=lambda x:190-70*x+18*math.sin(x*math.pi)
quack=lambda x:290-90*x+18*math.sin(x*math.pi*2)
synth("dog",[(.04,.29,bark,[(450,220,1.2),(1000,420,1)],.7,.65),(.46,.30,bark,[(480,240,1.2),(1100,450,1)],.7,.55)])
synth("cat",[(.03,.85,lambda x:430+265*math.sin(math.pi*x)-100*x,[(700,350,1),(1550,600,.8)],.13,.035)])
synth("duck",[(.03,.24,quack,[(650,225,1.4),(1300,400,1.2)],.44,.18),(.33,.23,quack,[(700,250,1.4),(1350,420,1)],.42,.17),(.65,.26,quack,[(650,225,1.5),(1200,350,1)],.4,.12)])
synth("cow",[(.03,1.30,lambda x:105+14*math.sin(math.pi*x)-17*x+2*math.sin(x*math.pi*5),[(240,130,1.3),(510,250,.55)],.11,.02)])
print("Created",*[p.name for p in sorted(OUT.glob("*.mp3"))])
