import numpy as np, sys
from PIL import Image, ImageFilter
from scipy import ndimage as ndi
src,dst,thr=sys.argv[1],sys.argv[2],float(sys.argv[3])
im=Image.open(src).convert('RGB'); a=np.array(im).astype(float)
mn=a.min(axis=2)
bg=mn>=thr
lab,n=ndi.label(bg)
edge=set(lab[0,:])|set(lab[-1,:])|set(lab[:,0])|set(lab[:,-1]); edge.discard(0)
m=np.isin(lab,list(edge))
# hole-free: also treat near-white pixels adjacent to bg as bg via 1px dilation fringe
fg=~m
fg=ndi.binary_opening(fg,iterations=1)
lab2,n2=ndi.label(fg); sizes=ndi.sum(fg,lab2,range(1,n2+1)); keep=np.argmax(sizes)+1
fg=ndi.binary_fill_holes(lab2==keep)
fg=ndi.binary_erosion(fg,iterations=1)
alpha=Image.fromarray((fg*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.9))
# shadow: ground ellipse made in code, skip
out=im.copy(); out.putalpha(alpha)
bb=alpha.point(lambda v:255 if v>20 else 0).getbbox(); out=out.crop(bb); out.save(dst); print(dst,out.size)
bgc=Image.new('RGBA',out.size,(200,16,46,255)); bgc.alpha_composite(out); bgc.convert('RGB').save(dst.replace('.png','_test.png'))
