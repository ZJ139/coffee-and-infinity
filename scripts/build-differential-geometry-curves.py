#!/usr/bin/env python3
"""Exact parametric figures for §2.1; shared SVG/PDF geometry."""
from pathlib import Path
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.font_manager import FontProperties

R=Path(__file__).resolve().parents[1]
font=FontProperties(fname=str(R/'assets/fonts/fandol/FandolSong-Regular.otf'))
plt.rcParams.update({'svg.fonttype':'path','font.size':11,'mathtext.fontset':'cm',
                     'axes.unicode_minus':False,'axes.spines.top':False,'axes.spines.right':False})
navy='#10136B'; orange='#D97757'; ink='#141413'; gray='#8E8B87'

def save(fig,stem):
    for folder,ext in [('public/figures/differential-geometry','svg'),('print/differential-geometry-figures','pdf')]:
        dest=R/f'{folder}/{stem}.{ext}';dest.parent.mkdir(parents=True,exist_ok=True)
        fig.savefig(dest,bbox_inches='tight',facecolor='white')
    plt.close(fig)

def axes(ax):
    ax.set_aspect('equal');ax.axhline(0,color=gray,lw=.7);ax.axvline(0,color=gray,lw=.7)
    ax.tick_params(labelsize=9)

fig,ax=plt.subplots(figsize=(7,3.25),layout='constrained')
t=np.linspace(-1.35,1.35,401);ax.plot(t,t*t,color=navy,lw=2,label=r'$\mathbf{r}(t)=(t,t^2)$')
ax.plot([-1.5,1.5],[0,0],color=orange,lw=1.5,label=r'$T_0\mathbf{r}$')
for a in [-.8,1.1]:
    ax.plot([a,a],[0,a*a],'--',color=gray,lw=1)
    ax.scatter([a],[a*a],color=navy,s=23,zorder=4)
    ax.annotate('',(a,0),(a,.19),arrowprops={'arrowstyle':'-|>','color':gray})
ax.scatter([0],[0],color=ink,s=24,zorder=4)
ax.text(.09,.12,r'$\mathbf{p}$');ax.text(1.17,.1,r'$\mathbf{e}$')
ax.set(xlim=(-1.6,1.6),ylim=(-.24,2),xlabel=r'$u=x$',ylabel=r'$y$')
ax.legend(frameon=False,loc='upper center');axes(ax)
save(fig,'regular-local-graph')

fig,axs=plt.subplots(1,3,figsize=(9,3),layout='constrained')
t=np.linspace(-1.1,1.1,501)
axs[0].plot(t**3,0*t,color=navy,lw=2)
axs[1].plot(t**3,t**2,color=navy,lw=2)
axs[1].plot([0,0],[-.1,1.3],'--',color=orange,lw=1.2)
axs[2].plot(np.sign(t)*t*t,t*t,color=navy,lw=2)
for i,ax in enumerate(axs):
    axes(ax);ax.scatter([0],[0],color=orange,s=28,zorder=4)
    ax.set(xlim=(-1.45,1.45),ylim=(-.35,1.4),xlabel=r'$x$',ylabel=r'$y$')
    ax.set_title(['参数退化，像集为直线','尖点：同一无向切线','折角：两条不同切线'][i],fontproperties=font,fontsize=12)
    ax.text(.5,-.34,[r'$(t^3,0)$',r'$(t^3,t^2)$',r'$(t|t|,t^2)$'][i],transform=ax.transAxes,ha='center',fontsize=12)
save(fig,'curve-singularities')

fig,axs=plt.subplots(2,1,figsize=(8,4),layout='constrained')
t=np.linspace(-.18,2*np.pi+.18,700)
for ax,a in zip(axs,[.6,1.]):
    x=t-a*np.sin(t);y=1-a*np.cos(t)
    speed2=(1-a*np.cos(t))**2+(a*np.sin(t))**2
    assert np.allclose(speed2,1+a*a-2*a*np.cos(t))
    ax.plot(x,y,color=navy,lw=1.8);ax.axhline(0,color=gray,lw=.8)
    ax.set_aspect('equal');ax.set(xlim=(-.3,6.6),ylim=(-.18,2.15),ylabel=r'$y$')
    ax.set_title('短幅摆线（a = 0.6）' if a<1 else '普通摆线（a = 1）',fontproperties=font,fontsize=12)
    if a==1: ax.scatter([0,2*np.pi],[0,0],s=25,color=orange,zorder=5)
axs[-1].set_xlabel(r'$x$')
save(fig,'rolling-curves')

fig=plt.figure(figsize=(9,3.7),layout='constrained')
ax=fig.add_subplot(121,projection='3d');ay=fig.add_subplot(122)
t=np.linspace(0,np.pi,801);x=np.cos(t)**2;y=np.sin(t)*np.cos(t);z=np.sin(t)
assert np.allclose(x*x+y*y,x) and np.allclose(x*x+y*y+z*z,1)
assert np.all(z>=-1e-12)
speed2=np.sin(2*t)**2+np.cos(2*t)**2+np.cos(t)**2
assert np.min(speed2)>=1-1e-12
ax.plot(x,y,z,color=navy,lw=2)
ax.scatter([1],[0],[0],color=orange,s=35)
for v in [np.array([0,1,1]),np.array([0,1,-1])]:
    h=np.linspace(-.25,.25,30);a=np.array([1,0,0])[:,None]+v[:,None]*h
    ax.plot(*a,color=orange,lw=1.2,ls='--')
ax.set(xlabel=r'$x$',ylabel=r'$y$',zlabel=r'$z$',xlim=(-.1,1.15),ylim=(-.6,.6),zlim=(-.2,1.15))
ax.set_box_aspect((1.2,1.2,1.35));ax.view_init(elev=23,azim=-62)
ax.set_title('上半空间的交线',fontproperties=font,fontsize=12)
for tt in [np.linspace(0,.45,150),np.linspace(np.pi-.45,np.pi,150)]:
    ay.plot(np.sin(tt)*np.cos(tt),np.sin(tt),color=navy,lw=2)
h=np.linspace(-.1,.48,150)
ay.plot(h,h,'--',color=orange,lw=1.2);ay.plot(-h,h,'--',color=orange,lw=1.2)
ay.scatter([0],[0],color=orange,s=30,zorder=4)
axes(ay);ay.set(xlim=(-.55,.55),ylim=(-.12,.53),xlabel=r'$y$',ylabel=r'$z$')
ay.set_title('端点附近的 yz 投影',fontproperties=font,fontsize=12)
ay.text(.19,.13,r'$t\to0^+$',fontsize=12);ay.text(-.48,.13,r'$t\to\pi^-$',fontsize=12)
save(fig,'sphere-cylinder-curve')
print('Built four exact SVG/PDF figure pairs; rolling and intersection identities checked.')
