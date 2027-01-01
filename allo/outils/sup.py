import sherpa_onnx as S,numpy as np,glob
D=glob.glob('st/sherpa*')[0]+'/'
def mk(n=2):
    return S.OfflineTts(S.OfflineTtsConfig(model=S.OfflineTtsModelConfig(supertonic=S.OfflineTtsSupertonicModelConfig(duration_predictor=D+'duration_predictor.int8.onnx',text_encoder=D+'text_encoder.int8.onnx',vector_estimator=D+'vector_estimator.int8.onnx',vocoder=D+'vocoder.int8.onnx',tts_json=D+'tts.json',unicode_indexer=D+'unicode_indexer.bin',voice_style=D+'voice.bin'),num_threads=n)))
def dis(t,s,sid,v=1.,steps=12):
    g=S.GenerationConfig();g.sid=sid;g.num_steps=steps;g.speed=v;g.extra['lang']='fr';a=t.generate(s,g);return np.array(a.samples,dtype='f8'),a.sample_rate
def f0(x,sr):
    r=[]
    for i in range(0,len(x)-2048,1024):
        w=x[i:i+2048]
        if abs(w).max()<.05:continue
        w=w-w.mean();c=np.correlate(w,w,'full')[2047:];lo,hi=int(sr/400),int(sr/60);k=lo+np.argmax(c[lo:hi])
        if c[k]>.5*c[0]:r.append(sr/k)
    return np.median(r) if r else 0
