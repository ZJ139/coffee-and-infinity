#!/usr/bin/env python3
"""Exact affine data, orthographic projection, shared SVG/PDF figures."""
from pathlib import Path
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.font_manager import FontProperties
R=Path(__file__).resolve().parents[1]
font=FontProperties(fname=str(R/'assets/fonts/fandol/FandolSong-Regular.otf'))
plt.rcParams.update({'mathtext.fontset':'cm','font.family':'serif','font.size':12,'svg.fonttype':'path','axes.unicode_minus':False})
ink='#141413'; orange='#D97757'; navy='#10136B';paper='#FAF9F5'
# Orthographic screen coordinates: two orthonormal row vectors.
a=np.deg2rad(30);e=np.deg2rad(24)
P=np.array([[np.cos(a),-np.sin(a),0],[np.sin(e)*np.sin(a),np.sin(e)*np.cos(a),np.cos(e)]])
assert np.allclose(P@P.T,np.eye(2))
Q=np.array([[0.,-1,0],[1,0,0],[0,0,1]])
S=np.diag([-1.,1,1]);I=np.eye(3)
def point(ax,v,label,color=ink,off=(3,3)):
 xy=P@v;ax.plot(*xy,'o',color=color,ms=3);ax.annotate(label,xy,xytext=off,textcoords='offset points',color=color,fontsize=12)
def arrow(ax,p,v,label,color,scale=1):
 z=P@p;w=P@(p+v*scale)
 ax.update_datalim(np.array([z,w]));ax.autoscale_view()
 ax.annotate('',w,z,arrowprops={'arrowstyle':'-|>','color':color,'lw':1.6})
 ax.annotate(label,w,xytext=(3,2),textcoords='offset points',color=color,fontsize=12)
def frame(ax,p,B,color,labels):
 for i,l in enumerate(labels):arrow(ax,p,B[:,i],l,color)
def segment(ax,a,b,color=ink,dashed=False):
 xy=np.array([P@a,P@b]);ax.plot(xy[:,0],xy[:,1],color=color,lw=1,ls='--' if dashed else '-')
def prepare(ax,title):
 ax.set_aspect('equal');ax.axis('off');ax.set_title(title,fontproperties=font,fontsize=15,pad=14,color=ink)
def save(fig,stem):
 fig.savefig(R/f'public/figures/differential-geometry/{stem}.svg',bbox_inches='tight',facecolor=paper)
 fig.savefig(R/f'print/differential-geometry-figures/{stem}.pdf',bbox_inches='tight',facecolor=paper)
 plt.close(fig)
# A single fixed point vs simultaneously transformed point and frame.
p=np.array([2.6,.7,.15]);q=np.array([.8,.6,1.5]);F=lambda v:Q@v+p
fig,axs=plt.subplots(1,2,figsize=(10,4.3));fig.subplots_adjust(wspace=.32)
prepare(axs[0],'同一点，两个标架')
frame(axs[0],np.zeros(3),I,navy,[r'$i$',r'$j$',r'$k$']);frame(axs[0],p,Q,orange,[r'$e_1$',r'$e_2$',r'$e_3$'])
point(axs[0],np.zeros(3),r'$O$',navy,(-13,-12));point(axs[0],p,r'$p$',orange,(6,-12));point(axs[0],q,r'$q$')
segment(axs[0],np.zeros(3),q,navy,True);segment(axs[0],p,q,orange,True)
prepare(axs[1],'同一运动，标架与点同时移动')
frame(axs[1],np.zeros(3),I,navy,[r'$i$',r'$j$',r'$k$']);frame(axs[1],p,Q,orange,[r'$Qi$',r'$Qj$',r'$Qk$'])
point(axs[1],np.zeros(3),r'$O$',navy,(-13,-12));point(axs[1],p,r'$F(O)$',orange,(5,-15))
point(axs[1],q,r'$q$',navy);point(axs[1],F(q),r'$F(q)$',orange)
segment(axs[1],np.zeros(3),q,navy,True);segment(axs[1],p,F(q),orange,True)
for ax in axs:ax.margins(.20)
save(fig,'frame-change')
B=np.array([[1.,1,0],[0,1,0],[0,0,1.5]])
assert np.allclose(B.T@B,(Q@B).T@(Q@B)) and np.allclose(B.T@B,(S@B).T@(S@B))
fig,axs=plt.subplots(1,3,figsize=(10,3.7));fig.subplots_adjust(wspace=.3)
for ax,C,title,color in zip(axs,[B,Q@B,S@B],['原标架：右手','旋转后：右手','反射后：左手'],[navy,orange,ink]):
 prepare(ax,title);frame(ax,np.zeros(3),C,color,[r'$e_1$',r'$e_2$',r'$e_3$']);point(ax,np.zeros(3),r'$O$',color,(-10,-12))
 for i in range(3):
  for j in range(i+1,3):segment(ax,C[:,i],C[:,i]+C[:,j],color,True);segment(ax,C[:,j],C[:,i]+C[:,j],color,True)
 ax.margins(.22)
save(fig,'gram-orientation')
print('Generated two mathematical figures as SVG and PDF.')
