"""Build the demo soundtrack from the same trimmed local clips used by the viewer.
Use --extract DIR only to regenerate the clips from the six original MP3s.
"""
import subprocess as sp, json, argparse
from pathlib import Path
import numpy as np
from scipy.io.wavfile import write
from scipy.ndimage import gaussian_filter1d
p=argparse.ArgumentParser()
p.add_argument('--extract',type=Path)
p.add_argument('output',nargs='?',default='soundtrack.wav')
args=p.parse_args()
root=Path(__file__).resolve().parent.parent
score=json.loads((root/'src/score.json').read_text())
music=root/'assets/audio'
sr=48000
env={}
def read(path,start,duration):
    raw=sp.check_output(['ffmpeg','-loglevel','error','-i',str(path),'-ss',str(start),'-t',str(duration),'-vn','-f','f32le','-ar',str(sr),'-ac','2','-'])
    return np.frombuffer(raw,dtype='<f4').reshape(-1,2).copy()
if args.extract:
    for name in dict.fromkeys(a['id'] for a in score['pages']):
        pages=[a for a in score['pages'] if a['id']==name]
        info=pages[0]
        source=next(i for i in args.extract.glob('*.mp3') if i.name.startswith(info['artist']+' - '))
        duration=max(i['live'] for i in pages)
        s=read(source,info['from'],duration)
        rms=np.mean(s**2)**.5
        s*=min(.155/rms,1.0/np.max(abs(s)))
        sp.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(sr),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','256k',str(music/(name+'.mp3'))],input=s.tobytes(),check=True)
        print(name,info['from'],duration,rms)
mix=[np.zeros((round(score['intro']*sr),2),dtype='f')]
for index,info in enumerate(score['pages']):
    name=info['id']
    s=read(music/(name+'.mp3'),0,info['live'])
    if name not in env or len(env[name])<info['live']*60:
        mono=s.mean(axis=1).reshape(-1,800)
        spectrum=np.abs(np.fft.rfft(mono*np.hanning(800)))
        edges=[1,3,6,12,23,48,95,174,328]
        values=np.stack([np.linalg.norm(spectrum[:,a:b],axis=1) for a,b in zip(edges,edges[1:])],axis=1)
        scale=np.percentile(values,98,axis=0)
        env[name]=np.round(100*gaussian_filter1d(np.clip(values/scale,0,1)**.7,1.55,axis=0)).astype(int).tolist()
    take=s[:round(sr*info['demo'])]
    fade=round(sr*(.7 if index==6 else .087))
    end=len(take)-(round(.2*sr) if index==6 else 0)
    take[end-fade:end]*=np.cos(np.linspace(0,np.pi/2,fade))[:,None]
    take[end:]=0
    take[:720]*=np.sin(np.linspace(0,np.pi/2,720))[:,None]
    mix.append(take)
    print(index+1,info['title'],sum(map(len,mix[:-1]))/sr,'->',sum(map(len,mix))/sr, np.max(abs(take)))
if args.extract:(music/'spectrum.json').write_text(json.dumps(env,separators=(',',':')))
write(args.output,sr,(np.clip(np.concatenate(mix),-1,1)*30000).astype('int16'))
