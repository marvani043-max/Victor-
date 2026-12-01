import sys, numpy as np, onnxruntime as ort
from PIL import Image
model, outdir = sys.argv[1], sys.argv[2]
sess = ort.InferenceSession(model, providers=['CPUExecutionProvider'])
inp = sess.get_inputs()[0]
print(inp.name, inp.shape)
for f in sys.argv[3:]:
    im = Image.open(f).convert('RGB')
    w, h = im.size
    x = np.asarray(im.resize((1024, 1024), Image.BICUBIC)).astype(np.float32) / 255.0
    x = (x - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225]
    x = x.transpose(2, 0, 1)[None].astype(np.float32)
    y = sess.run(None, {inp.name: x})[0][0, 0]
    y = 1 / (1 + np.exp(-y))
    m = Image.fromarray((y * 255).clip(0, 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)
    name = f.rsplit('/', 1)[-1].replace('.png', '')
    m.save(f'{outdir}/{name}-mask.png')
    print('done', name)
