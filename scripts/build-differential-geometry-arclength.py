#!/usr/bin/env python3
"""Exact SVG/PDF figures for §2.2 from shared numerical geometry."""
from pathlib import Path
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.font_manager import FontProperties
R=Path(__file__).resolve().parents[1]
font=FontProperties(fname=str(R/'assets/fonts/fandol/FandolSong-Regular.otf'))
plt.rcParams.update({'svg.fonttype':'path','font.size':11,'mathtext.fontset':'cm',
 'axes.spines.top':False,'axes.spines.right':False,'axes.unicode_minus':False})
navy='#10136B';orange='#D97757';gray='#8E8B87'
def save(fig,stem):
 for folder,ext in [('public/figures/differential-geometry','svg'),('print/differential-geometry-figures','pdf')]:
  out=R/f'{folder}/{stem}.{ext}';out.parent.mkdir(parents=True,exist_ok=True)
  fig.savefig(out,bbox_inches='tight',facecolor='white')
  if ext=='svg':out.write_text('\n'.join(line.rstrip() for line in out.read_text().splitlines())+'\n')
 plt.close(fig)
fig,axs=plt.subplots(1,3,figsize=(9,3.2),layout='constrained')
t=np.linspace(0,np.pi/2,501)
for ax,n in zip(axs,[2,4,8]):
 q=np.linspace(0,np.pi/2,n+1)
 ax.plot(np.cos(t),np.sin(t),color=navy,lw=2)
 ax.plot(np.cos(q),np.sin(q),'-o',color=orange,lw=1.5,ms=4)
 computed=np.hypot(np.diff(np.cos(q)),np.diff(np.sin(q))).sum()
 exact=2*n*np.sin(np.pi/(4*n));assert np.isclose(computed,exact) and exact<np.pi/2
 ax.set_aspect('equal');ax.set(xlim=(-.04,1.08),ylim=(-.04,1.08),xlabel='$x$',ylabel='$y$')
 ax.set_title(f'$n={n}$',fontsize=12)
 ax.text(.5,-.30,rf'$\ell(P)={exact:.5f}$',transform=ax.transAxes,ha='center')
save(fig,'arc-polygons')
fig=plt.figure(figsize=(9,3.6),layout='constrained')
ax=fig.add_subplot(121,projection='3d');ay=fig.add_subplot(122)
t=np.linspace(-1.1,1.1,601)
for eps,color in [(1,navy),(-1,orange)]:
 x=np.cosh(t);y=eps*np.sinh(t);z=t
 assert np.allclose(x*x-y*y,1) and np.allclose(x,np.cosh(z))
 ax.plot(x,y,z,color=color,lw=2)
 ay.plot(y,z,color=color,lw=2,label=rf'$\varepsilon={eps}$')
 h=np.linspace(-.65,.65,50);ay.plot(eps*h,h,'--',color=color,lw=1)
ax.scatter([1],[0],[0],color='#141413',s=24)
ax.set(xlabel='$x$',ylabel='$y$',zlabel='$z$',xticks=[1,1.5],yticks=[-1,0,1],zticks=[-1,0,1]);ax.tick_params(labelsize=9,pad=1);ax.set_box_aspect((1.3,2.5,2.2));ax.view_init(elev=23,azim=-55)
ax.set_title('两个正则分支',fontproperties=font,fontsize=12)
ay.scatter([0],[0],color='#141413',s=24,zorder=5)
ay.set_aspect('equal');ay.set(xlabel='$y$',ylabel='$z$');ay.legend(frameon=False)
ay.set_title('交点附近的 yz 投影',fontproperties=font,fontsize=12)
save(fig,'arc-cylinder-branches')
print('Built two exact SVG/PDF figure pairs; chord and surface identities verified.')
