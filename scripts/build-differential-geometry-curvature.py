#!/usr/bin/env python3
"""Exact geometric data for §2.3; each figure has matching SVG/PDF exports."""
from pathlib import Path
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.font_manager import FontProperties
R=Path(__file__).resolve().parents[1]
font=FontProperties(fname=str(R/'assets/fonts/fandol/FandolSong-Regular.otf'))
plt.rcParams.update({'svg.fonttype':'path','font.family':'serif','font.serif':['cmr10'],'font.size':11,'mathtext.fontset':'cm',
 'axes.formatter.use_mathtext':True,'axes.spines.top':False,'axes.spines.right':False,'axes.unicode_minus':False})
navy='#10136B';orange='#D97757';gray='#73716F';ink='#141413'
def save(fig,stem):
 for folder,ext in [('public/figures/differential-geometry','svg'),('print/differential-geometry-figures','pdf')]:
  out=R/f'{folder}/{stem}.{ext}';out.parent.mkdir(parents=True,exist_ok=True)
  fig.savefig(out,bbox_inches='tight',facecolor='white')
  if ext=='svg':out.write_text('\n'.join(line.rstrip() for line in out.read_text().splitlines())+'\n')
 plt.close(fig)
def arrow(ax,p,v,color):
 ax.annotate('',xy=p+v,xytext=p,arrowprops={'arrowstyle':'->','color':color,'lw':1.7})
fig,axs=plt.subplots(1,2,figsize=(9,3.5),layout='constrained')
a=.75;u=np.linspace(-.25,1.22,301);p0=np.array([2.,0]);p1=2*np.array([np.cos(a),np.sin(a)])
t0=np.array([0.,1]);t1=np.array([-np.sin(a),np.cos(a)])
assert np.isclose(np.linalg.norm(t1-t0),2*np.sin(a/2))
ax=axs[0];ax.plot(2*np.cos(u),2*np.sin(u),color=navy,lw=1.5)
q=np.linspace(0,a,101);ax.plot(2*np.cos(q),2*np.sin(q),color=orange,lw=3)
ax.scatter(*np.array([p0,p1]).T,color=ink,s=20,zorder=5)
arrow(ax,p0,t0,navy);arrow(ax,p1,t1,navy)
ax.text(2.08,.55,r'$T(s)$');ax.text(.65,2.19,r'$T(s+h)$')
ax.text(1.75,-.27,r'$P$');ax.text(1.25,1.25,r'$Q$')
ax.text(.1,.13,r'$R=2,\quad h=2\theta$',transform=ax.transAxes)
ax.set(xlim=(.25,2.5),ylim=(-.35,2.65));ax.set_aspect('equal');ax.axis('off')
ax.set_title('原曲线：比较相同长度内的转向',fontproperties=font,fontsize=12)
ax=axs[1];q=np.linspace(0,2*np.pi,501)
ax.plot(np.cos(q),np.sin(q),color='#D8D5D0',lw=1)
arrow(ax,np.zeros(2),t0,navy);arrow(ax,np.zeros(2),t1,navy);arrow(ax,t0,t1-t0,orange)
q=np.linspace(np.pi/2,np.pi/2+a,101);ax.plot(np.cos(q),np.sin(q),color=navy,lw=2)
ax.plot(.27*np.cos(q),.27*np.sin(q),color=gray)
ax.text(-.2,.38,r'$\theta$');ax.text(.05,1.05,r'$T(s)$');ax.text(-1.04,.83,r'$T(s+h)$')
ax.text(-.8,1.18,r'$\|\Delta T\|=2\sin(\theta/2)$',color=orange)
ax.text(.06,-.1,r'$O$');ax.set(xlim=(-1.22,1.12),ylim=(-1.13,1.42));ax.set_aspect('equal');ax.axis('off')
ax.set_title('切线像：用弦长替代转角',fontproperties=font,fontsize=12)
save(fig,'curvature-turning')

P=np.array([1.,0.,0.]);T=np.array([0.,2.,1.])/np.sqrt(5);N=np.array([-1.,0.,0.]);B=np.cross(T,N)
F=np.column_stack((T,N,B));assert np.allclose(F.T@F,np.eye(3)) and np.isclose(np.linalg.det(F),1)
rho=1.25;C=P+rho*N
q=np.linspace(0,2*np.pi,401);circle=C[:,None]+rho*(T[:,None]*np.sin(q)-N[:,None]*np.cos(q))
assert np.allclose(B@(circle-P[:,None]),0) and np.allclose(np.linalg.norm(circle-C[:,None],axis=0),rho)
fig=plt.figure(figsize=(9,3.7),layout='constrained');ax=fig.add_subplot(121,projection='3d');ay=fig.add_subplot(122)
t=np.linspace(-1.6,1.6,401);ax.plot(np.cos(t),np.sin(t),t/2,color=ink,lw=1.8)
a,b=np.meshgrid(np.linspace(-.6,1.2,2),np.linspace(-.3,2.1,2));plane=P[:,None,None]+T[:,None,None]*a+N[:,None,None]*b
ax.plot_surface(*plane,color=navy,alpha=.07,shade=False)
ax.plot(*circle,color=orange,lw=1.3)
for v,label,col in [(T,'T',navy),(N,'N',orange),(B,'B',gray)]:
 ax.quiver(*P,*v,length=1,normalize=False,color=col,arrow_length_ratio=.12,linewidth=1.6)
 pos=P+1.12*v;ax.text(*pos,f'${label}$',fontsize=12,color=col)
ax.scatter(*P,color=ink,s=22);ax.text(*(P+np.array([.12,-.12,-.12])),'$P$')
ax.scatter(*C,color=orange,s=18);ax.text(*(C+np.array([-.4,-.2,0])),'$C$',color=orange)
ax.set(xlim=(-1.65,1.55),ylim=(-1.55,1.55),zlim=(-1.,1.35),xlabel='$x$',ylabel='$y$',zlabel='$z$')
ax.set_xticks([-1,0,1]);ax.set_yticks([-1,0,1]);ax.set_zticks([0,1]);ax.tick_params(labelsize=8,pad=0)
ax.set_box_aspect((3.2,3.1,2.35));ax.view_init(elev=23,azim=-58)
ax.set_title('螺旋线的三维标架',fontproperties=font,fontsize=12)
ay.plot(rho*np.sin(q),rho*(1-np.cos(q)),color=orange,lw=1.8)
ay.scatter([0,0],[0,rho],color=[ink,orange],s=22,zorder=5)
arrow(ay,np.zeros(2),np.array([1.,0.]),navy);arrow(ay,np.zeros(2),np.array([0.,1.]),orange)
ay.plot([0,0],[0,rho],'--',color=gray,lw=.8)
ay.text(1.04,-.04,'$T$');ay.text(.1,.8,'$N$');ay.text(.12,1.3,r'$C=P+\rho N$')
ay.text(-.58,-.27,r'$P\ (\odot B)$');ay.text(.5,2.5,r'$\rho=5/4$')
ay.set(xlim=(-1.6,1.9),ylim=(-.4,2.9));ay.set_aspect('equal');ay.axis('off')
ay.set_title('密切平面中的曲率圆',fontproperties=font,fontsize=12)
save(fig,'frenet-frame-circle')
print('Built two SVG/PDF pairs; chord, orthonormal frame, orientation and circle identities verified.')
