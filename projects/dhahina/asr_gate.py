# Excerpt from a private repository (file: tools/asr_gate.py, lines 1-33). Shown read-only for portfolio purposes.
#!/usr/bin/env python3
"""Listens to clips with a speech recogniser and says whether it heard the same sounds, tones included.
stdin: JSON list of {"file": <audio file>, "text": <Chinese>}  →  stdout: JSON {file: {"heard": text, "same": bool}}.
Used by tools/tonefix.mjs: a corrected clip is kept only when it is still heard as the word, with its tones.
Needs the recogniser of tools/audio.py (SHERPA_DIR, ASR_DIR) and ffmpeg."""
import json, os, re, subprocess, sys, tempfile, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import audio  # the voice's dictionary: text → sounds with tones (Tones.read)

def sounds(text):
    return [tuple(ph or ['?']) for pos, ph in audio.TONES.read(''.join(audio.CJK.findall(text)))]

def main():
    items = json.load(sys.stdin); out = {}
    with tempfile.TemporaryDirectory() as tmp:
        wavs = {}
        for k, it in enumerate(items):
            w = f'{tmp}/c{k:04d}.wav'
            subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', it['file'], '-ar', '16000', '-ac', '1', w], check=True)
            wavs[w] = it
        env = {**os.environ, 'LD_LIBRARY_PATH': f'{audio.SHERPA_DIR}/lib'}
        names = list(wavs); heard = {}
        for i in range(0, len(names), 100):
            r = subprocess.run([f'{audio.SHERPA_DIR}/bin/sherpa-onnx-offline', f'--paraformer={audio.ASR_DIR}/model.int8.onnx', f'--tokens={audio.ASR_DIR}/tokens.txt', '--num-threads=2', *names[i:i + 100]],
                               capture_output=True, text=True, env=env)
            for name, js in re.findall(r'\n(?:[^\n]*/)?(c\d{4})\.wav\n(\{.*?\})\n', r.stdout + r.stderr): heard[f'{tmp}/{name}.wav'] = json.loads(js)['text']
        for w, it in wavs.items():
            h = heard.get(w, '')
            out[it['file']] = {'heard': h, 'same': bool(audio.CJK.findall(h)) and sounds(h) == sounds(it['text'])}
    json.dump(out, sys.stdout, ensure_ascii=False)

if __name__ == '__main__':
    main()
