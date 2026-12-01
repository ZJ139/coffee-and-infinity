#!/usr/bin/env python3
"""Derivative decomposition at t=0 of exp(t/2)(cos(t),sin(t),0)."""
from pathlib import Path
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.font_manager import FontProperties
R=Path(__file__).resolve().parents[1]
font=FontProperties(fname=str(R/'assets/fonts/fandol/FandolSong-Regular.otf'))
plt.rcParams.update({'svg.fonttype':'path','font.size':13,'axes.unicode_minus':False})
ink='#141413';orange='#D97757';navy='#10136B';paper='#FAF9F5'
fig,axs=plt.subplots(1,2,figsize=(9,3.5))
for ax in axs:ax.set_aspect('equal');ax.axis('off')
t=np.linspace(-.8,.8,200);xy=np.exp(t/2)*np.array([np.cos(t),np.sin(t)])
axs[0].plot(*xy,color=navy,lw=1.6)
axs[0].annotate('',(1,0),(0,0),arrowprops={'arrowstyle':'-|>','color':navy,'lw':1.8})
axs[0].annotate('',(1.3,.6),(1,0),arrowprops={'arrowstyle':'-|>','color':orange,'lw':1.8})
axs[0].text(.3,-.25,'位置向量',fontproperties=font,color=navy)
axs[0].text(1.12,.18,'速度方向',fontproperties=font,color=orange)
axs[0].set_xlim(-.1,2.15);axs[0].set_ylim(-.8,1.3)
axs[0].set_title('原点出发的向量与端点轨迹',fontproperties=font,color=ink)
a=np.array([.5,0.]);b=np.array([0.,1.]);v=a+b
assert np.dot(a,b)==0 and np.allclose(v,[.5,1.])
for w,color in [(a,navy),(b,orange),(v,ink)]:
 axs[1].annotate('',w,(0,0),arrowprops={'arrowstyle':'-|>','color':color,'lw':1.8})
axs[1].plot([.5,.5],[0,1],'--',color=orange,lw=.8)
axs[1].plot([0,.5],[1,1],'--',color=navy,lw=.8)
axs[1].text(.2,-.20,'长度变化',fontproperties=font,color=navy)
axs[1].text(-.12,.5,'方向变化',fontproperties=font,color=orange,ha='right')
axs[1].text(.56,.95,'总变化',fontproperties=font,color=ink)
axs[1].set_xlim(-.8,1.2);axs[1].set_ylim(-.3,1.3)
axs[1].set_title('同起点比较两种变化分量',fontproperties=font,color=ink)
fig.tight_layout(pad=1.3)
for folder,ext in [('public/figures/differential-geometry','svg'),('print/differential-geometry-figures','pdf')]:
 fig.savefig(R/f'{folder}/vector-derivative.{ext}',bbox_inches='tight',facecolor=paper)
