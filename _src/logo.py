from PIL import Image, ImageFilter
import numpy as np, potrace, os
S=os.path.dirname(os.path.abspath(__file__))
im=Image.open(os.path.join(S,'old/logo-removebg-preview281229-1920w.png')).convert('RGBA')
k=4; im=im.resize((im.width*k,im.height*k),Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.5))
a=np.asarray(im).astype(int); al=a[...,3]>128
r,g,b=a[...,0],a[...,1],a[...,2]
gold=al&(r-b>50); grey=al&~gold
out={}
for name,m in (('grey',grey),('gold',gold)):
    paths=[]
    for c in potrace.Bitmap(m).trace(turdsize=20,alphamax=1.0,opticurve=True):
        d=f'M{c.start_point.x/k:.1f} {c.start_point.y/k:.1f}'
        for s in c.segments:
            if s.is_corner: d+=f'L{s.c.x/k:.1f} {s.c.y/k:.1f}L{s.end_point.x/k:.1f} {s.end_point.y/k:.1f}'
            else: d+=f'C{s.c1.x/k:.1f} {s.c1.y/k:.1f} {s.c2.x/k:.1f} {s.c2.y/k:.1f} {s.end_point.x/k:.1f} {s.end_point.y/k:.1f}'
        paths.append(d+'Z')
    out[name]=paths
ys=np.where(grey.any(axis=1))[0]; xs=np.where(grey.any(axis=0))[0]
print('grey bbox',xs.min()/k,ys.min()/k,xs.max()/k,ys.max()/k)
# split: wordmark (top big) vs tagline (small text below). find row gap
rows=grey.any(axis=1); segs=[];s=None
for i,v in enumerate(rows):
    if v and s is None: s=i
    if not v and s is not None: segs.append((s/k,i/k)); s=None
print('row segs',segs)
open(os.path.join(S,'logo_paths.txt'),'w').write(repr(out))
