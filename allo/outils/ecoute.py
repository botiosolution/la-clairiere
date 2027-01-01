import sherpa_onnx,numpy as np
from scipy.signal import resample_poly
W='w/sherpa-onnx-whisper-small/small-'
R=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=W+'encoder.int8.onnx',decoder=W+'decoder.int8.onnx',tokens=W+'tokens.txt',language='fr',num_threads=4)
def ent(x,sr):
    s=R.create_stream();s.accept_waveform(sr,np.concatenate([np.zeros(3000),x,np.zeros(5000)]).astype('f4'));R.decode_stream(s);return s.result.text.strip()
