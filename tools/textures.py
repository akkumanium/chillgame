"""Generate the seamless, hand-coloured surface maps and cloud panorama."""
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import map_coordinates, gaussian_filter
from scipy.spatial import cKDTree
from pathlib import Path
root=Path(__file__).resolve().parent.parent/'assets'
rng=np.random.default_rng(8840)
def grid(h,w):
    global Y,X,H,W
    H,W=h,w
    Y,X=np.mgrid[:h,:w].astype('f')
def noise(s,k=1):
    w,h=max(2,round(W/s)),max(2,round(H/(s*k)))
    return map_coordinates(rng.standard_normal((h,w),dtype='f'),(Y*h/H,X*w/W),mode='grid-wrap',order=3)
def fract(s,k=1,n=6,dec=.58):
    return sum(noise(s/2**i,k)*dec**i for i in range(n))
def save(name,a):
    Image.fromarray(np.clip(a,0,255).astype('uint8')).save(root/(name+'.jpg'),quality=93,subsampling=0)
def rgb(x):
    return x[...,None]
grid(512,512)
fine=fract(14)+noise(1)*.65
save('plaster',225+fract(76)*9+fine*9)
save('grain',190+fract(6,12)*18+fine*8+noise(45)*12)
save('cliff',188+fract(55,.55)*22+fine*12-abs(fract(100))*10)
save('sand',np.array([254,235,199])+rgb(fract(90)*5+fine*5+noise(1)*9))
def cells(n,d):
    points=((np.mgrid[:n,:n].reshape(2,-1).T+.5+rng.uniform(-d,d,(n*n,2)))*W/n)
    return cKDTree(points,boxsize=W).query(np.stack((X+fract(32)*1.3,Y+fract(32)*1.3),axis=-1),k=3)
dist,id=cells(8,.34)
edge=(dist[:,:,1]-dist[:,:,0])*.5
h=np.minimum(1,np.maximum(0,(edge-1)/5))**.55
base=rng.uniform(168,222,(64,))[id[:,:,0]]
hue=rng.uniform(-10,9,(64,))[id[:,:,0]]
stone=138+(base-138)*np.minimum(1,h*1.5)+25*h+fine*8+fract(40)*6+40*(np.gradient(h)[0]+np.gradient(h)[1])
save('paving',np.stack([stone+hue,stone*.945,stone*.85-hue],axis=-1))
dist,id=cells(12,.47)
v=dist[:,:,1]-dist[:,:,0]
save('water',np.stack([125+fract(38,.52,5)*36,125+fract(27,.65,5)*38,255*np.exp(-v*.26)],axis=-1))
# Sky panorama, in angular coordinates
grid(690,4096)
alt=(640-Y)/652
sky=np.array([9,77,213])+rgb(np.exp(-np.maximum(0,alt)*4.2))*[111,144,47]+rgb(fract(250,.34)*2)
sky+=rgb(np.exp(-((alt-.02)/.07)**2))*[55,9,0]
warpX=fract(66,1,7,.64)*10
warpY=fract(47,1,7,.64)*8
for layer in [0,1,2]:
    field=np.full_like(X,-1.)
    light=np.zeros_like(X)
    def puff(x,y,r,stretch):
        x=int(x%W)
        y=int(640-y)
        for cx in (x-W,x,x+W):
            if cx+2*r<0 or cx-2*r>=W: continue
            a=np.s_[max(0,int(y-r*1.2)):int(y+r*1.2),max(0,int(cx-r*stretch*1.2)):int(cx+r*stretch*1.2)]
            dx=(X[a]-cx)/(r*stretch)
            dy=(Y[a]-y)/r
            z=1-dx**2-dy**2
            ds=np.sqrt(np.maximum(z,0))
            f=z*r**.7
            lit=.64-.53*dy+.33*dx+.2*ds
            light[a]=np.where(f>field[a],lit,light[a])
            field[a]=np.maximum(f,field[a])
    if layer==0: groups=[(x,rng.uniform(22,53),rng.uniform(17,53)) for x in range(0,W,83)]
    if layer==1: groups=[(x,rng.uniform(53,90),rng.uniform(46,105)) for x in [120,500,890,1430,1590,1940,2310,2590,2800,3100,3430,3940]]
    if layer==2: groups=[(200,95,134),(760,115,185),(1540,85,132),(2160,94,132),(2460,82,72),(3330,117,190),(3770,99,111)]
    for x,y,r in groups:
        puff(x,y,.39*r,4.3)
        for i in range(34):
            dx=rng.uniform(-1.85,1.85)
            rr=r*rng.uniform(.13,.54)*(1.1-.29*abs(dx))
            puff(x+dx*r,y+r*(rng.uniform(-.13,1.3)*np.exp(-dx**2)),rr,rng.uniform(.91,1.77))
    scale=[.44,.86,1.32][layer]
    c=[np.clip(Y+warpY*scale,0,H-1),X+warpX*scale]
    def warp(a,s):
        return map_coordinates(gaussian_filter(a,s,mode='wrap'),c,order=1,mode='grid-wrap')
    f=warp(field,1.6)
    b=warp(light,5)
    tone=np.clip(b*.56+alt*1.4+.05*fract(31)+.065,0,1.1)
    cloud=[125,175,238]+rgb(tone)*[140,87,22]
    alpha=np.clip((f+.2)*.55,0,1)*[.66,.92,.99][layer]*np.clip(alt*28,0,1)
    sky=sky+rgb(alpha)*(cloud-sky)
save('sky',gaussian_filter(sky,(.85,.85,0)))
