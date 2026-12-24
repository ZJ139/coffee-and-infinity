"""Rebuild numerical analysis figures from mathematical coordinates, in SVG and PDF."""
from math import exp, log, sqrt
from pathlib import Path
import matplotlib as mpl
mpl.use("Agg")
import matplotlib.pyplot as plt
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
WEB = ROOT / "public" / "figures" / "numerical-analysis"
PRINT = ROOT / "print" / "numerical-analysis-figures"
INK, BLUE, ORANGE = "#141413", "#10136B", "#D97757"
mpl.rcParams.update({
    "svg.fonttype": "path", "svg.hashsalt": "suli-mayers-1",
    "mathtext.fontset": "cm", "font.size": 17, "text.color": INK,
    "lines.solid_capstyle": "round", "lines.solid_joinstyle": "round",
    "pdf.fonttype": 42, "path.simplify": False,
})


def panel(xlim, ylim):
    fig = plt.figure(figsize=(6.3, 4.0), facecolor="white")
    ax = fig.add_axes((.015, .015, .97, .97), xlim=xlim, ylim=ylim)
    ax.set_axis_off()
    return fig, ax


def label(ax, x, y, math, color=INK, size=17, ha="center", va="center"):
    return ax.text(x, y, f"${math}$", ha=ha, va=va, fontsize=size,
                   color=color, zorder=8)


def line(ax, xs, ys, color=INK, width=1.0, z=2):
    ax.plot(xs, ys, color=color, linewidth=width, zorder=z)


def dot(ax, x, y, color, diameter=7):
    ax.plot(x, y, "o", markersize=diameter, markerfacecolor=color,
            markeredgecolor="white", markeredgewidth=.8, zorder=7)


def axes(ax, left, right, bottom, top, ox=0, oy=0):
    style = dict(arrowstyle="-|>", color=INK, lw=.95, mutation_scale=12,
                 shrinkA=0, shrinkB=0)
    ax.annotate("", (right, oy), (left, oy), arrowprops=style, zorder=1)
    ax.annotate("", (ox, top), (ox, bottom), arrowprops=style, zorder=1)
    ax.annotate("$x$", (right, oy), xytext=(4, 0), textcoords="offset points",
                ha="left", va="center")
    ax.annotate("$y$", (ox, top), xytext=(-6, 0), textcoords="offset points",
                ha="right", va="center")


def export(fig, name):
    WEB.mkdir(parents=True, exist_ok=True)
    PRINT.mkdir(parents=True, exist_ok=True)
    fig.savefig(WEB / (name + ".svg"), metadata={"Date": None})
    fig.savefig(PRINT / (name + ".pdf"), metadata={"CreationDate": None})
    plt.close(fig)


def staircase():
    fig, ax = panel((.878, 1.39), (.891, 1.395))
    a = .946
    axes(ax, a, 1.35, a, 1.365, a, a)
    for t in (1, 1.1, 1.2, 1.3):
        line(ax, [a-.004, a], [t, t])
        label(ax, a-.011, t, str(t), size=15, ha="right")
    x = np.linspace(a, 1.338, 301)
    line(ax, x, x, INK, 1.5)
    line(ax, x, np.log(2*x+1), BLUE, 2.2)
    for y, color, name in [(1.340, BLUE, r"y=\ln(2x+1)"), (1.279, INK, "y=x")]:
        line(ax, [.972, 1.010], [y, y], color, 2.1 if color==BLUE else 1.5)
        label(ax, 1.021, y, name, color, ha="left")
    orbit = [1.]
    for _ in range(5):
        orbit.append(log(2*orbit[-1]+1))
    xi = 1.2564312086261697
    assert abs(log(2*xi+1)-xi) < 1.e-14
    for t, name in [(1, "x_0=1"), (orbit[1], "x_1"), (orbit[2], "x_2"), (xi, r"\xi")]:
        line(ax, [t, t], [a, t], INK, .55, 1)
        label(ax, t, .918, name, size=16)
    for start, end in zip(orbit, orbit[1:]):
        line(ax, [start, start, end], [start, end, end], ORANGE, 2.4, 4)
    dot(ax, 1, 1, ORANGE, 6)
    dot(ax, xi, xi, BLUE, 8)
    label(ax, 1.248, 1.305, r"(\xi,\xi)", BLUE, ha="right")
    export(fig, "staircase")


def roots():
    fig, ax = panel((-2.92, 2.65), (-1.28, 5.52))
    axes(ax, -2.78, 2.38, -1.04, 5.24)
    x = np.linspace(-2.71, log(5.12), 401)
    line(ax, x, np.exp(x), BLUE, 2.3)
    line(ax, [-2.71, 2.19], [-.71, 4.19], ORANGE, 2.2)
    label(ax, .95, 4.61, "y=e^x", BLUE)
    label(ax, -1.51, 3.27, "y=x+2", ORANGE)
    line(ax, [-1.16, -.61], [2.94, 1.48], ORANGE, .95)
    neg, pos = -1.8414056604369606, 1.1461932206205825
    for t, name in [(neg, r"\xi_2"), (pos, r"\xi_1")]:
        assert abs(exp(t)-t-2) < 1.e-14
        line(ax, [t, t], [0, t+2], INK, .7, 1)
        dot(ax, t, t+2, INK, 8)
        label(ax, t, -.51, name, size=18)
    label(ax, -.13, -.40, "0", size=15)
    export(fig, "roots")


def tangent():
    fig, ax = panel((.913, 2.30), (-1.06, 3.0))
    axes(ax, 1, 2.215, -.88, 2.83, 1)
    label(ax, .970, -.22, "1", size=15, ha="right")
    for t in (1, 2):
        line(ax, [.991, 1], [t, t])
        label(ax, .970, t, str(t), ha="right", size=15)
    x = np.linspace(1.060, 2.17, 301)
    line(ax, x, x*x-2, BLUE, 2.35)
    # The tangent at (2, 2) has equation y = 4x - 6.
    line(ax, [1.426, 2.17], [-.296, 2.68], ORANGE, 1.9, 4)
    line(ax, [2, 2], [0, 2], INK, .7, 1)
    dot(ax, 2, 2, INK, 7.5)
    label(ax, 1.944, 2.30, "(2,2)", ha="right")
    label(ax, 2, -.225, "x_0=2")
    label(ax, 1.242, 1.74, "y=x^2-2", BLUE, ha="left")
    line(ax, [1.425, 1.596], [1.529, .602], BLUE, .95)
    label(ax, 1.718, .455, "y=4x-6", ORANGE, ha="left")
    line(ax, [1.807, 1.715], [.65, .818], ORANGE, .95)
    xi, x1 = sqrt(2), 1.5
    line(ax, [xi, x1], [0, 0], ORANGE, 3.0, 5)
    dot(ax, xi, 0, BLUE, 7.6)
    dot(ax, x1, 0, ORANGE, 7.6)
    line(ax, [xi, 1.347], [-.08, -.487], BLUE, .9)
    label(ax, 1.325, -.740, r"\sqrt{2}", BLUE)
    line(ax, [x1, 1.578], [-.055, -.409], ORANGE, .9)
    label(ax, 1.627, -.61, "x_1=1.5", ORANGE)
    export(fig, "tangent")



def secant():
    """Show the first two straight-line models on a common scale, then zoom."""
    fig = plt.figure(figsize=(6.5, 4.4), facecolor="white")
    ax = fig.add_axes((.01, .36, .98, .63), xlim=(.55,3.38), ylim=(-2.6,17.9))
    ax.set_axis_off()
    f = lambda t: np.exp(t)-t-2
    m, d = (f(3)-f(1))/2, exp(1)-1
    chord, newton = 1-f(1)/m, 1-f(1)/d
    root = 1.1461932206205825
    assert 1 < chord < root < newton
    line(ax, [.74,3.26], [0,0], INK, .9)
    x = np.linspace(.88,3.065,201)
    line(ax, x, f(x), BLUE, 2.15)
    line(ax, [.89,3], f(1)+m*(np.array([.89,3])-1), ORANGE, 2.05)
    line(ax, [.88,2.59], f(1)+d*(np.array([.88,2.59])-1), INK, 1.35)
    for x in [1,3]:
        line(ax, [x,x], [0,f(x)], INK,.65)
        dot(ax,x,f(x),BLUE,7)
        label(ax,x,-1.98,"x_"+str(int(x==3))+"="+str(x),size=15)
    label(ax, 2.83,16, "Q", BLUE)
    label(ax, .82,1.24,"P", BLUE)
    label(ax,.755,15.5,"f(x)=e^x-x-2",BLUE,17,ha="left")
    label(ax,1.81,9.4,"PQ",ORANGE,16)
    label(ax,2.04,5.62,"f",BLUE,17)
    ax = fig.add_axes((.01, .01, .98, .37), xlim=(.965,1.208), ylim=(-.40,.48))
    ax.set_axis_off()
    line(ax,[.982,1.197],[0,0],INK,.8)
    x = np.linspace(.997,1.193,151)
    line(ax,x,f(x),BLUE,2.3)
    line(ax,[1,1.084], [f(1),f(1)+.084*m],ORANGE,2.1)
    line(ax,[1,1.195], [f(1),f(1)+.195*d],INK,1.4)
    dot(ax,1,f(1),BLUE,6)
    label(ax,.989,-.26,"P",BLUE,14)
    for t, tx, ty, name, color in [(chord,1.035,.31,r"x_2",ORANGE),
        (root,1.129,.31,r"\xi",BLUE),(newton,1.163,-.235,r"N(1)",INK)]:
        line(ax,[t,tx],[0,.65*ty],color,.75)
        dot(ax,t,0,color,6.8)
        label(ax,tx,ty,name,color)
    export(fig,"secant")


def bisect():
    fig, ax = panel((-2.46,3.40),(-.25,3.47))
    for y, right, keep_left in [(2.53,1.5,True),(.88,3.,False)]:
        a, b = -2, right
        c = (a+b)/2
        lo, hi = (a,c) if keep_left else (c,b)
        f = lambda x:x*(x-1)*(x+1)
        assert f(lo)*f(hi)<0
        line(ax,[a,b],[y,y],INK,1.2)
        line(ax,[lo,hi],[y,y],ORANGE,4.7)
        for x in (-1,0,1):
            dot(ax,x,y,BLUE,9)
            label(ax,x,y-.28,str(x),BLUE,16)
        for x, name in [(a,"-2"),(c,"-0.25" if keep_left else "0.5"),(b,"1.5" if keep_left else "3")]:
            line(ax,[x,x],[y-.08,y+.09],INK,1.25)
            label(ax,x,y+.29,name,INK,16)
            label(ax,x,y+.645, "+" if f(x)>0 else "-",INK,17)
        label(ax,(lo+hi)/2,y-.69,r"\xi=-1" if keep_left else r"\xi=1",ORANGE,17)
    export(fig,"bisect")


def basins():
    """A bar is a sample of one starting value per column, not an interval proof."""
    colors = ["#6D3F27","#2E7771",BLUE,ORANGE,"#8764A8","#D5B05C","#eeeeee"]
    names = [r"-\infty","-1","0","1","3",r"+\infty"]
    fig = plt.figure(figsize=(7.2,3.35),facecolor="white")
    axis = fig.add_axes((0,0,1,1),xlim=(0,1),ylim=(0,1))
    axis.set_axis_off()
    for i,name in enumerate(names):
        left=.047+i*.16
        line(axis,[left,left+.049],[.915,.915],colors[i],6)
        label(axis,left+.064,.915,name,INK,15,ha="left")
    for y, a, b in [(.596,-2.,4.),(.176,.445784,.445790)]:
        n = 1500
        x = a + (np.arange(n)+.5)*(b-a)/n
        state = np.full(n,6,dtype=int)
        for _ in range(120):
            state[x<=-5]=0
            state[x>=5]=5
            for i,t in enumerate([-1,0,1,3],1):
                state[abs(x-t)<=.01]=i
            active = state==6
            if not active.any():
                break
            z = x[active]
            p = z*(z*z-1)*(z-3)
            dp = ((4*z-9)*z-2)*z+3
            x[active] -= p/(dp-(z-1)*p)
        assert (state!=6).all()
        bounds = np.r_[0,np.flatnonzero(np.diff(state))+1,n]
        for i,j in zip(bounds,bounds[1:]):
            axis.add_patch(mpl.patches.Rectangle((.067+.866*i/n,y),.866*(j-i)/n,.18,
                           color=colors[state[i]],lw=0))
        for i in range(7):
            u = .067+.866*i/6
            if a>0 and i%2: continue
            line(axis,[u,u],[y-.029,y],INK,.9)
            label(axis,u,y-.083, "%.6f"%(a+i*1e-6) if a>0 else str(i-2),INK,14)
    u = .067+.866*(.445787+2)/6
    line(axis,[.067,u,.933],[.372,.456,.372],INK,.7)
    dot(axis,u,.456,INK,5)
    export(fig,"basins")




def matrix(ax, x, rows, color_for, dx=.96):
    # Same row and column pitches on the two sides of a permutation.
    for i, row in enumerate(rows):
        for j, cell in enumerate(row):
            label(ax, x+(j-1)*dx, 2.25-i, str(cell), color_for(i,j), 18)
    for side in (-1,1):
        end = x + side*(dx+.54)
        line(ax,[end-.15*side,end,end,end-.15*side],[-.28,-.28,2.78,2.78],INK,1.1)


def triangular_factors():
    fig,ax=plt.subplots(figsize=(6.3,2.55))
    ax.set_position([0,0,1,1])
    ax.set(xlim=(0,9.6),ylim=(-.56,3.4))
    ax.axis("off")
    label(ax,.58,1.25,'L=',ORANGE,18)
    label(ax,5.51,1.25,'U=',BLUE,18)
    matrix(ax,2.84,[[1,0,0],[2,1,0],[-1,3,1]],lambda i,j: ORANGE if i>j else INK)
    matrix(ax,7.77,[[1,1,1],[0,2,0],[0,0,-3]],lambda i,j: BLUE if i<=j else INK)
    export(fig,"lu")


def row_swap():
    fig,ax=plt.subplots(figsize=(6.3,2.8))
    ax.set_position([0,0,1,1])
    ax.set(xlim=(0,10.6),ylim=(-.64,3.97))
    ax.axis("off")
    rows=[[2,4,2],[0,1,1],[r"-\frac{1}{2}",7,-3]]
    for x,order in [(2.08,[0,1,2]), (8.52,[0,2,1])]:
        label(ax,x,3.42, r'(' + ','.join(str(i) for i in ([2,1,3] if x<5 else [2,3,1])) + ')',INK,16)
        matrix(ax,x,[rows[i] for i in order],
               lambda i,j: (ORANGE if order[i]==2 else BLUE) if i>0 else INK,1.12)
        line(ax,[x-.49,x-.49],[-.20,1.73],INK,.7)
    for a,b,c in [(1.25,.25,BLUE),(.25,1.25,ORANGE)]:
        ax.annotate("", (6.61,b), (3.99,a),arrowprops=dict(arrowstyle="-|>",lw=1.6,color=c))
    label(ax,5.30,2.18,"S_{23}",INK,17)
    export(fig,"pivot")


def solve_cost():
    fig,ax=plt.subplots(figsize=(6.5,3.6))
    ax.set_position([.125,.14,.85,.82])
    k=np.arange(1,9)
    for y,c,marker,formula in [(28*k,INK,'s','28k'),(48+15*k,ORANGE,'^','48+15k'),
                                (13+15*k,BLUE,'o','13+15k')]:
        ax.plot(k,y,marker=marker,markersize=5.2,color=c,lw=1.7)
        label(ax,8.24,y[-1],formula,c,15,'left')
    ax.set(xlim=(.67,10.6),ylim=(0,240),xticks=k,yticks=[0,50,100,150,200])
    ax.tick_params(labelsize=12,colors=INK)
    ax.spines[['top','right']].set_visible(False)
    ax.spines['bottom'].set_bounds(.67,8.5)
    ax.spines['left'].set_bounds(0,230)
    label(ax,8.49,-18,"k",size=15)
    ax.set_axisbelow(True)
    ax.grid(axis="y",lw=.5,alpha=.14,color=INK)
    export(fig,"solve-cost")


def sensitivity():
    # Use the same scale on the two axes and across both panels.
    fig = plt.figure(figsize=(7.4, 3.38), facecolor='white')
    t = np.linspace(0, 2*np.pi, 501)
    for k, b in enumerate([1, .25]):
        ax = fig.add_axes([.008 + .55*k, .025, .434, .95], aspect='equal',
                          xlim=(-1.32, 1.40), ylim=(-1.32, 1.40))
        ax.set_axis_off()
        style = dict(arrowstyle="-|>", color=INK, lw=.95, mutation_scale=11)
        ax.annotate("", (1.32,0), (-1.25,0), arrowprops=style)
        ax.annotate("", (0,1.34), (0,-1.25), arrowprops=style)
        line(ax, np.cos(t), b*np.sin(t), BLUE, 1.85)
        for x,y,color in [(1,0,BLUE),(0,b,ORANGE)]:
            line(ax,[0,x],[0,y],color,2.3,5)
            dot(ax,x,y,color,8)
        label(ax,1.04,-.22,'1',BLUE,16)
        label(ax,.15,b+.12 if not k else b+.21,'1' if not k else r'\frac{1}{4}',ORANGE,17,'left')
        label(ax,-.085,-.075,'0',INK,13,'right','top')
        label(ax,-1.15,1.15,r'Ax' if k else 'x',INK,18,'left')
    ax.annotate('', xy=(.542,.525), xytext=(.458,.525), xycoords='figure fraction',
                arrowprops=dict(arrowstyle='->', lw=1.4, color=INK, mutation_scale=17))
    fig.text(.5,.612,r'$A$',ha='center',va='center',fontsize=17,color=INK)
    export(fig,'sensitivity')


def hilbert():
    """Compute the two largest eigenvalues using a positive, explicit inverse."""
    from math import comb
    n_values = np.arange(2, 13)
    logs = []
    for n in n_values.tolist():
        i = np.arange(n)
        h = 1.0 / (i[:, None]+i[None, :]+1)
        c = np.array([(n-j)*comb(n+j,j)*comb(n,j) for j in range(n)], dtype=float)
        inv = h*np.outer(c,c)
        logs.append(np.log10(np.linalg.eigvalsh(h)[-1] * np.linalg.eigvalsh(inv)[-1]))
    assert logs[0] < 2 and logs[-2] < 15 < logs[-1]
    fig,ax = plt.subplots(figsize=(6.45,3.85),facecolor='white')
    ax.set_position([.135,.135,.82,.82])
    ax.set(xlim=(1.8,12.85),ylim=(0,18),xticks=n_values,yticks=np.arange(0,19,3))
    ax.set_yticklabels([r'$10^{'+str(i)+'}$' for i in range(0,19,3)])
    ax.set_xticklabels([f'${i}$' for i in n_values])
    ax.tick_params(labelsize=14,colors=INK,length=3.5)
    ax.spines[['top','right']].set_visible(False)
    ax.spines['bottom'].set_bounds(1.8,12.4)
    ax.spines['left'].set_bounds(0,18)
    ax.set_axisbelow(True)
    ax.grid(axis='y',lw=.5,alpha=.17,color=INK)
    line(ax,[1.82,12.4],[15,15],ORANGE,1.35)
    line(ax,n_values,logs,BLUE,1.85,3)
    for n,y in zip(n_values,logs):
        dot(ax,n,y,BLUE,6.6)
    label(ax,2.21,16.57,r'\kappa_2(H_n)',BLUE,17,'left')
    label(ax,2.21,13.64,r'10^{15}',ORANGE,15,'left')
    label(ax,12.66,-.99,'n',size=16)
    label(ax,8.7,3.5,r'\kappa_2(H_{12})\approx 1.71\times10^{16}',INK,15)
    export(fig,'hilbert')


def projection():
    """Right triangle in the affine plane through the data and two fits."""
    fig, ax = plt.subplots(figsize=(6.5, 3.25))
    ax.set_position([0, 0, 1, 1])
    ax.set(xlim=(0, 7.2), ylim=(-.85, 2.75), aspect='equal')
    ax.axis("off")
    u, v, h = 1.88, 5.79, 2.22
    line(ax, [.22, 6.98], [0, 0], INK, 1.05)
    line(ax, [u, v], [0, 0], BLUE, 2.5)
    line(ax, [u, u], [0, h], ORANGE, 2.5)
    line(ax, [u, v], [h, 0], INK, 1.65)
    line(ax, [u, u+.20, u+.20], [.20, .20, 0], INK, .95)
    dot(ax, u, 0, BLUE, 8)
    dot(ax, u, h, ORANGE, 8)
    dot(ax, v, 0, BLUE, 8)
    label(ax, u, h+.27, r"b", INK, 18)
    label(ax, u-.21, h/2, r"\|b_r\|_2", ORANGE, 17, "right")
    label(ax, u-.27, -.33, r"b_q=Ax_\ast", BLUE, 17)
    label(ax, v+.03, -.33, r"Ay", BLUE, 17)
    label(ax, (u+v)/2+.09, -.33, r"\|A(y-x_\ast)\|_2", BLUE, 16)
    label(ax, (u+v)/2+.78, h/2+.24, r"\|Ay-b\|_2", INK, 17)
    export(fig, "projection")


def schur_minimum():
    fig, ax = panel((-2.66, 2.04), (-1.8, 15.8))
    axes(ax, -2.4, 1.87, 0, 14.3)
    for x in (-2, -1, 0, 1):
        line(ax, [x, x], [-.16, .16])
        label(ax, x, -.78, str(x), size=14)
    for y, color in [(2, ORANGE), (1, BLUE), (0, INK)]:
        x = np.linspace(-y/2-sqrt((12-2*y*y)/4), -y/2+sqrt((12-2*y*y)/4), 201)
        q = 4*(x+y/2)**2 + 2*y*y
        line(ax, x, q, color, 2.1)
        dot(ax, -y/2, 2*y*y, color, 8)
        if y:
            line(ax, [-y/2, -y/2], [0, 2*y*y], color, .8)
            line(ax, [-y/2, 0], [2*y*y, 2*y*y], color, .8)
            label(ax, .09, 2*y*y, str(2*y*y), color, 14, "left")
            label(ax, (-2.1 if y == 1 else -.87), 13.32, f"y={y}", color, 15)
        else:
            label(ax, 1.69, 13.32, "y=0", color, 15)
    for t in ax.texts:
        if t.get_text() == "$y$":
            t.set_text("$Q$")
    export(fig, "schur-minimum")


def band_pattern():
    fig, ax = panel((-2.8, 13.8), (-.55, 11.2))
    ax.set_aspect("equal")
    for i in range(1, 11):
        label(ax, -.15, 10-i, str(i), size=13)
        label(ax, i, 10.22, str(i), size=13)
        for j in range(1, 11):
            if -1 <= j-i <= 2:
                dot(ax, j, 10-i, ORANGE if j == i else BLUE, 10)
    for x, dx in ((.45,.28),(10.55,-.28)):
        line(ax, [x+dx,x,x,x+dx], [-.48,-.48,9.48,9.48], width=1.25)
    label(ax, 11.6, 6.1, "p=1", BLUE, 16, "left")
    label(ax, 11.6, 4.5, "q=2", BLUE, 16, "left")
    label(ax, 11.6, 2.9, "i=j", ORANGE, 16, "left")
    export(fig, "band-pattern")


def green_column():
    fig, ax = panel((-.92, 8.86), (-.36, 2.57))
    axes(ax, -.2, 8.54, 0, 2.32)
    for t in ax.texts:
        if t.get_text() == "$y$":
            t.set_text("$x_i$")
        if t.get_text() == "$x$":
            t.set_text("$i$")
    line(ax, [3,3], [0,15/8], ORANGE, 1)
    line(ax, [0,3,8], [0,15/8,0], BLUE, 2.25)
    for i in range(9):
        dot(ax,i,min(i,3)*(8-max(i,3))/8,ORANGE if i==3 else BLUE,8)
        label(ax, i, -.17, str(i), ORANGE if i==3 else INK, 14)
    label(ax, 3, 2.21, r"\frac{15}{8}", ORANGE, 19)
    label(ax, 1.05, 1.28, r"\frac{5i}{8}", BLUE, 18)
    label(ax, 5.92, 1.42, r"\frac{3(8-i)}{8}", BLUE, 18)
    export(fig, "green-column")


def norm_balls():
    fig, ax = panel((-1.85, 3.85), (-1.62, 1.62))
    ax.set_aspect("equal")
    theta = np.linspace(0, 2*np.pi, 401)
    line(ax, [-1,1,1,-1,-1], [-1,-1,1,1,-1], BLUE, 2)
    line(ax, np.cos(theta), np.sin(theta), ORANGE, 2)
    line(ax, [0,1,0,-1,0], [1,0,-1,0,1], INK, 1.4)
    for x,y in ((-1,0),(1,0),(0,1),(0,-1)):
        dot(ax,x,y,INK)
    dot(ax, 0, 0, INK)
    label(ax, 0, -.23, r"\xi")
    label(ax, -.93, 1.3, r"\xi+(-r,r)", BLUE, 14)
    label(ax, 1.15, -1.29, r"\xi+(r,-r)", BLUE, 14)
    for y,n,c in ((.67,r"\infty",BLUE),(0,"2",ORANGE),(-.67,"1",INK)):
        line(ax,[1.45,1.82],[y,y],c,2)
        label(ax, 1.99, y, r"\|x-\xi\|_{"+n+"}=r",c,16,"left")
    export(fig, "norm-balls")


# Each pixel samples the centre of one cell in the stated rectangle.
def exponential_basins(bounds, width=384):
    a,b,c,d = bounds
    height = int(round(width*(d-c)/(b-a)))
    x = a+(np.arange(width)+.5)*(b-a)/width
    y = c+(np.arange(height)+.5)*(d-c)/height
    z = (x[None,:]+1j*y[:,None]).ravel()
    active = np.arange(z.size)
    # Unresolved, two real roots, then three classes of conjugate pairs.
    palette = np.array([[20,20,19],[255,253,249],[16,19,107],
                        [217,119,87],[84,156,154],[162,179,229]],dtype=np.uint8)
    outcome = np.zeros(z.size,dtype=int)
    with np.errstate(over="ignore",invalid="ignore",divide="ignore"):
        for k in range(81):
            if not active.size:
                break
            w = z[active]
            right = w.real > 0
            t = np.exp(np.where(right,-w,w))
            f = np.where(right,1-(w+2)*t,t-w-2)
            df = np.where(right,1-t,t-1)
            ok = np.abs(f) <= 1.e-10*np.where(right,np.abs(t),1)
            roots = w[ok]
            m = np.floor(np.abs(roots.imag)/(2*np.pi)).astype(int)
            outcome[active[ok]] = np.where(m==0,1+(roots.real>0),3+(m-1)%3)
            if k==80:
                break
            good = ~ok & (np.abs(df)>1.e-14)
            moved = w[good]-f[good]/df[good]
            finite = np.isfinite(moved) & (np.abs(moved)<1.e6)
            active = active[good][finite]
            z[active] = moved[finite]
    return palette[outcome.reshape(height,width)]


def exponential_atlas():
    from matplotlib.patches import Rectangle
    windows = [(-5,15,-4,24), (2,3,1.6,2.6), (2.4,2.55,2.1,2.25),
               (2.4825,2.4975,2.2075,2.2225), (2.493,2.496,2.21,2.213),
               (2.493645,2.493665,2.21073,2.21075)]
    for j,name in enumerate(["exponential-basins","exponential-zoom"]):
        fig,axes3 = plt.subplots(1,3,figsize=(8.4,3.22))
        fig.subplots_adjust(left=.016,right=.984,bottom=.05,top=.86,wspace=.085)
        for i,ax in enumerate(axes3,3*j):
            box = windows[i]
            ax.imshow(exponential_basins(box),extent=box,origin="lower",interpolation="none")
            ax.set_xticks([])
            ax.set_yticks([])
            ax.set_title("$"+"ABCDEF"[i]+"$",fontsize=19,color=BLUE,pad=6)
            if i<5:
                a,b,c,d=windows[i+1]
                for color,lw in [("white",2.3),(INK,1.1)]:
                    ax.add_patch(Rectangle((a,c),b-a,d-c,ec=color,lw=lw,fill=False))
            for spine in ax.spines.values():
                spine.set_color(INK)
                spine.set_linewidth(.6)
        export(fig, name)


def circle_ellipse():
    """The four intersections and the upper edge crossed by the first iterate."""
    fig = plt.figure(figsize=(8.5, 3.95), facecolor="white")
    ax = fig.add_axes((.01, .012, .484, .976), xlim=(-1.59, 1.79), ylim=(-1.40, 1.47))
    ax.set_aspect("equal")
    ax.set_axis_off()
    axes(ax, -1.54, 1.44, -1.18, 1.19)
    ax.texts[-1].set_text("$x_2$")
    ax.texts[-2].set_text("$x_1$")
    t = np.linspace(0, 2*np.pi, 481)
    line(ax, np.cos(t), np.sin(t), BLUE, 2.0)
    line(ax, 3*np.cos(t)/sqrt(5), sqrt(3/7)*np.sin(t), ORANGE, 2.0)
    for i, sx, sy in ((1,-1,1), (2,1,1), (3,-1,-1), (4,1,-1)):
        dot(ax, sx*sqrt(3)/2, sy/2, INK)
        label(ax, sx*1.075, sy*.725, r"\xi_"+str(i), size=16)
    label(ax, -.5, -1.12, "f_1=0", BLUE, 15, "right")
    label(ax, .28, -.43, "f_2=0", ORANGE, 15, "left")

    ax = fig.add_axes((.509, .012, .48, .976), xlim=(-.236, .817), ylim=(.511, .695))
    ax.set_axis_off()
    axes(ax, 0, .686, .55, .678, 0, .55)
    ax.texts[-1].set_text("$g_2$")
    ax.texts[-2].set_text("$x_1$")
    u = np.linspace(0, .68, 200)
    cap = sqrt(3/7)
    g = np.sqrt((9-5*u*u)/21)
    v = sqrt(31/84)
    line(ax, [0,.68], [cap,cap], BLUE, 1.15)
    line(ax, [0,.68], [.6,.6], ORANGE, 1.15)
    line(ax, [.5,.5], [.55,v], width=.85)
    line(ax, u, g, INK, 2.1)
    dot(ax, .5, v, ORANGE, 8)
    label(ax, -.02, cap, r"\sqrt{\frac{3}{7}}", BLUE, 15, "right")
    label(ax, -.02, .6, r"0.6", ORANGE, 15, "right")
    label(ax, -.02, .55, r"0.55", INK, 14, "right")
    label(ax, 0, .534, r"0", size=14)
    label(ax, .5, .534, r"0.5", size=14)
    label(ax, .47, .574, r"0.60749\ldots", INK, 15, "right")
    line(ax, [.35,.48], [.582,v-.001], width=.85)
    export(fig, "circle-ellipse")


def newton_projection():
    """Example 4.5. Clip both projected curves to the first octant."""
    fig, ax = panel((-.17, 2.04), (-.13, 1.14))
    ax.set_aspect('equal')
    axes(ax, 0, 1.08, 0, 1.08)
    for t in ax.texts:
        if t.get_text():
            t.set_text("$y$" if t.get_text()=="$x$" else "$z$")
    for value in (.5, 1):
        line(ax, [value,value], [-.016,0])
        label(ax, value, -.061, str(value), size=15)
        line(ax, [-.016,0], [value,value])
        label(ax, -.047, value, str(value), size=15, ha='right')
    label(ax, -.051, -.054, "0", size=15)
    t = np.linspace(0, np.pi/2, 201)
    line(ax, np.cos(t), np.sin(t), INK, .8)
    t = np.linspace(0, sqrt(4*sqrt(5)-8), 201)
    line(ax, t, np.sqrt(2-t*t/2)-1, BLUE, 2.25)
    line(ax, (np.sqrt(13-6*t*t)-2)/3, t, ORANGE, 2.25)
    y, z = .4966113929446564, .36992283074587236
    assert abs(y*y+2*z*z+4*z-2)<1.e-14
    assert abs(3*y*y+4*y+2*z*z-3)<1.e-14
    dot(ax, y, z, INK, 8)
    label(ax, y+.072, z+.093, "P", size=17)
    line(ax, [1.04,1.21],[.90,.90], BLUE, 2.25)
    label(ax, 1.29,.90, "C_1", BLUE, 17, ha="left")
    label(ax, 1.04,.74, r"y^2+2z^2+4z=2", BLUE, 15, ha="left")
    line(ax, [1.04,1.21],[.56,.56], ORANGE, 2.25)
    label(ax, 1.29,.56, "C_2", ORANGE, 17, ha="left")
    label(ax, 1.04,.40, r"3y^2+4y+2z^2=3", ORANGE, 15, ha="left")
    label(ax, 1.26,.16, r"y^2+z^2=1", size=15, ha="left")
    line(ax, [.996,1.19],[.089,.159], INK, .85)
    export(fig, "newton-projection")


def spectral_figures():
    # Same matrix as Examples 5.3, 5.6 and 5.8.
    A = np.array([[4,1,2,1,2], [1,3,0,-3,4], [2,0,1,2,2],
                  [1,-3,2,4,1], [2,4,2,1,1]], dtype=float)
    pairs = [(i,j) for i in range(5) for j in range(i+1,5)]
    fig, ax = plt.subplots(figsize=(7.1,3.55))
    fig.subplots_adjust(left=.155, right=.93, top=.91, bottom=.15)
    for serial, color, marker in [(True,ORANGE,"s"), (False,BLUE,"o")]:
        B = A.copy()
        norms = []
        for k in range(31):
            norms.append(2*sum(B[i,j]**2 for i,j in pairs))
            p,q = pairs[k%10] if serial else max(pairs,key=lambda ij: abs(B[ij]))
            d,b = (B[q,q]-B[p,p])/2,B[p,q]
            if b == 0:
                continue
            t = 1 if d == 0 else b/(d+np.copysign(np.hypot(d,b),d))
            c = 1/np.hypot(1,t)
            R = np.eye(5)
            R[p,p] = R[q,q] = c
            R[p,q],R[q,p] = t*c,-t*c
            B = R.T@B@R
            B[p,q] = B[q,p] = 0
        ax.semilogy(range(31),norms,color=color,marker=marker,ms=4,lw=1.85)
    ax.set_xlim(-.3,30.5)
    ax.set_ylim(1e-26,1e4)
    ax.set_yticks(10.**np.arange(-24,3,6))
    ax.set_yticklabels([r"$10^{%d}$"%k for k in range(-24,3,6)])
    ax.set_xticks(range(0,31,5))
    ax.set_xticklabels(["$%d$"%k for k in range(0,31,5)])
    ax.tick_params(labelsize=14)
    ax.spines[["top","right"]].set_visible(False)
    ax.text(-.115,1.02,"$L$",transform=ax.transAxes)
    ax.text(1.025,-.08,"$k$",transform=ax.transAxes)
    export(fig,"jacobi-decay")

    # Show the small disc about -1 at higher magnification.
    fig = plt.figure(figsize=(8.0,4.35))
    ax = fig.add_axes([0,0,.665,1],aspect="equal",xlim=(-5.1,9.55),ylim=(-5.9,5.9))
    ax.axis("off")
    line(ax,[-4.9,9.17],[0,0],INK,.7)
    line(ax,[0,0],[-5,5],INK,.7)
    for x,r,s in [(4,.4,4.8),(-1,.35,7/460),(3,.3,2.5),(-3,.25,1.35)]:
        for radius,color in [(s,ORANGE),(r,BLUE)]:
            ax.add_patch(plt.Circle((x,0),radius,fill=False,color=color,lw=1.55))
        label(ax,x,-.84,str(x),size=12)
    label(ax,4,5.37,r"KAK^{-1}",ORANGE,14)
    label(ax,-2.9,1.94,"A",BLUE,15)
    inset = fig.add_axes([.68,.20,.30,.60],aspect="equal",xlim=(-1.022,-.978),ylim=(-.023,.023))
    inset.axis("off")
    line(inset,[-1.021,-.979],[0,0],INK,.7)
    inset.add_patch(plt.Circle((-1,0),7/460,fill=False,color=ORANGE,lw=1.65))
    dot(inset,-1,0,INK,5)
    dot(inset,-1.009109303,0,BLUE)
    label(inset,-1,-.004,"-1",size=13)
    label(inset,-1.0091,.004,r"\lambda",BLUE,15)
    label(inset,-1,.0195,r"r=\frac{7}{460}",ORANGE,14)
    export(fig,"gerschgorin")

    fig,ax = panel((-.65,5.25),(-1.25,2.65))
    ax.set_aspect("equal")
    # v = (-1,2), P = (2,1), x = P + .7v, Hx = P - .7v.
    line(ax,[-.45,4.8],[-.225,2.4],INK,1)
    label(ax,4.79,2.05,r"v^\perp")
    line(ax,[1.3,2.7],[2.4,-.4],INK,.9)
    line(ax,[2.16,2.24,2.08],[1.08,.92,.84],INK,.9)
    for end,color,xy,txt in [((1.3,2.4),BLUE,(1.04,2.37),"x"),
                             ((2.7,-.4),ORANGE,(2.95,-.57),"Hx"),
                             ((-.42,.84),INK,(-.41,1.11),"v")]:
        ax.annotate("",end,(0,0),arrowprops=dict(arrowstyle="-|>",lw=2,
                    color=color,mutation_scale=16,shrinkA=0,shrinkB=0))
        label(ax,*xy,txt,color,19)
    for x,y in [(1.65,1.7),(2.35,.3)]:
        line(ax,[x-.1,x+.1],[y-.05,y+.05],INK,1.2)
    dot(ax,2,1,INK,5)
    label(ax,1.82,.7,"P")
    label(ax,0,-.27,"O")
    export(fig,"householder")

    fig,ax = panel((-4.95,4.83),(-1.05,4.95))
    ends = [-4,-sqrt(6),2-sqrt(2),sqrt(6),2+sqrt(2),4]
    line(ax,[-4.4,4.4],[-.47,-.47],INK,.8)
    label(ax,4.52,-.77,r"\vartheta")
    label(ax,-4.38,4.63,r"s_4",size=17)
    for x in range(-4,5):
        line(ax,[x,x],[-.47,-.39],INK,.8)
        label(ax,x,-.79,str(x),size=14)
    for i,(a,b) in enumerate(zip(ends,ends[1:])):
        y = 4-i
        label(ax,-4.43,y,str(y),size=14)
        line(ax,[a,b],[y,y],BLUE,2.3)
        dot(ax,a,y,ORANGE if i==3 else BLUE,8)
        if i < 4:
            ax.plot(b,y,"o",color="white",mec=ORANGE if i==2 else BLUE,mew=1.65,ms=6,zorder=7)
    dot(ax,4,0,BLUE,8)
    ax.annotate(r"$\lambda_2=\sqrt{6}$",(sqrt(6),1.48),(.54,3.78),color=ORANGE,
                arrowprops=dict(arrowstyle="->",lw=1.15,color=ORANGE,shrinkB=2))
    export(fig,"sturm-count")



def spectral_accuracy():
    """Chapter 5 supplements. Use the QR rotation, never rounded table entries."""
    def graph(xrange, yrange, ticks, vertical):
        fig, ax = plt.subplots(figsize=(6.4,3.65))
        fig.subplots_adjust(.155,.16,.967,.93)
        ax.set_xlim(*xrange)
        ax.set_ylim(*yrange)
        ax.set_xticks(ticks)
        ax.set_yticks(vertical)
        ax.tick_params(labelsize=13,colors=INK,length=3)
        ax.spines[["top","right"]].set_visible(False)
        ax.grid(axis="y",lw=.65,color=INK,alpha=.18)
        return fig,ax

    fig,ax=graph((-.2,12.35),(-12.6,1.1),range(0,13,2),[0,-3,-6,-9,-12])
    ax.set_yticklabels([r"$1$",*[rf"$10^{{-{k}}}$" for k in (3,6,9,12)]])
    for dynamic,color,mark in [(False,ORANGE,"s"),(True,BLUE,"o")]:
        T=np.array([[13.,4.],[4.,10.]])
        offsets=[]
        for k in range(13):
            offsets.append(abs(T[1,0]))
            if offsets[-1]<1e-6:
                break
            mu=T[1,1] if dynamic else 9.
            c,s=T[0,0]-mu,T[1,0]
            Q=np.array([[c,-s],[s,c]])/np.hypot(c,s)
            T=Q.T@T@Q
        ax.plot(range(len(offsets)),np.log10(offsets),lw=2.1,color=color,
                marker=mark,ms=6,mec="white",mew=.6)
    label(ax,8.8,-2.5,r"\mu=9",ORANGE)
    label(ax,6.1,-9.9,r"\mu_k=d_k",BLUE)
    label(ax,11.45,-11.5,"k")
    export(fig,"qr-shift")

    fig,ax=graph((0,np.pi/2),(1.87,5.25),np.arange(5)*np.pi/8,[2,3,4,5])
    ax.set_xticklabels([r"$0$",r"$\pi/8$",r"$\pi/4$",r"$3\pi/8$",r"$\pi/2$"])
    x=np.linspace(0,np.pi/2,301)
    line(ax,x,2+3*np.sin(x)**2,BLUE,2.5)
    t=np.pi/6
    line(ax,[0,t,t],[2.75,2.75,2],ORANGE,1.65)
    dot(ax,t,2.75,ORANGE,8)
    label(ax,.33,3.22,r"R=2.75",ORANGE)
    label(ax,.62,4.58,r"2+3\sin^2\varphi",BLUE)
    label(ax,1.47,2.29,r"\varphi")
    export(fig,"rayleigh-angle")

    fig,ax=graph((0,1),(-.025,.47),[0,.25,.5,.75,1],[0,np.pi/16,np.pi/8])
    ax.set_yticklabels([r"$0$",r"$\pi/16$",r"$\pi/8$"])
    h=np.linspace(0,1,301)
    line(ax,h,.5*np.arctan(h),BLUE,2.45)
    line(ax,[0,1],[np.pi/8,np.pi/8],ORANGE,2.45)
    ax.plot(0,np.pi/8,"o",mfc="white",mec=ORANGE,mew=1.65,ms=7,clip_on=False,zorder=4)
    ax.plot(1,np.pi/8,"o",mfc=BLUE,mec="white",ms=8,clip_on=False,zorder=5)
    label(ax,.24,.318,r"\gamma=2h",ORANGE)
    label(ax,.72,.19,r"\gamma=2",BLUE)
    label(ax,.94,.024,"h")
    export(fig,"gap-angle")

    fig,axs=plt.subplots(1,2,figsize=(7.8,3.2),gridspec_kw={"width_ratios":[1,1.65]})
    fig.subplots_adjust(.015,.025,.985,.975,wspace=.08)
    for a in axs:
        a.set_aspect("equal")
        a.set_axis_off()
    def arrow(a,p,q,color):
        a.annotate("",q,p,arrowprops=dict(arrowstyle="-|>",lw=2.3,color=color,
                   mutation_scale=15,shrinkA=0,shrinkB=0))
    a=axs[0]
    a.set_xlim(-.18,1.28)
    a.set_ylim(-.45,.93)
    t=np.linspace(0,np.pi/2,150)
    line(a,np.cos(t),np.sin(t),INK,.8)
    arrow(a,(0,0),(1,0),BLUE)
    arrow(a,(0,0),(3/sqrt(10),1/sqrt(10)),ORANGE)
    label(a,1.066,-.12,"x_1",BLUE)
    label(a,1.066,.396,"x_2",ORANGE)
    label(a,-.055,-.114,"O")
    a=axs[1]
    a.set_xlim(-3.4,.72)
    a.set_ylim(-.75,1.65)
    arrow(a,(0,0),(-3,0),BLUE)
    arrow(a,(-3,0),(0,1),ORANGE)
    arrow(a,(0,0),(0,1),INK)
    label(a,-1.5,-.28,"-3x_1",BLUE)
    label(a,-1.79,.86,r"\sqrt{10}\,x_2",ORANGE)
    label(a,.26,.61,"e_2")
    label(a,.095,-.23,"O")
    export(fig,"skew-basis")


def interpolation_figures():
    def save(fig, name):
        export(fig, name)
        path = WEB / (name + ".svg")
        path.write_text("".join(line.rstrip() + "\n" for line in path.read_text().splitlines()))

    def chart(w=6.2, h=3.55):
        fig, ax = plt.subplots(figsize=(w, h))
        fig.subplots_adjust(left=.115, bottom=.155, right=.96, top=.935)
        return fig, ax

    def ticks(ax):
        ax.spines[['top', 'right']].set_visible(False)
        ax.spines[['bottom', 'left']].set_color(INK)
        ax.tick_params(colors=INK, labelsize=12, direction='out')
        ax.set_axisbelow(True)
        ax.grid(axis='y', color=INK, alpha=.13, lw=.7)

    # Figure 6.1. The exact error follows by evaluating 1-(1+x²)p at i.
    # A common magnification of [-.5,1.2] makes the two smaller curves legible.
    fig, axs = plt.subplots(2, 2, figsize=(8.5, 5.9),
                             gridspec_kw={'height_ratios': [1.4, 1]})
    fig.subplots_adjust(left=.074, right=.974, bottom=.089, top=.898, hspace=.20, wspace=.21)
    x = np.linspace(-5,5,1401)
    t = x*x
    f = 1/(1+t)
    for col,n in enumerate((10,20)):
        axs[0,col].set_title(f'$n={n}$',fontsize=18,pad=7)
        for row in range(2):
            ax = axs[row,col]
            ticks(ax)
            ax.set_xlim(-5,5)
            ax.set_xticks([-5,-2.5,0,2.5,5])
            if not row:
                ax.tick_params(labelbottom=False)
                ax.set_ylim((-.48,2.14) if not col else (-65,8))
            else:
                ax.set_ylim(-.14,1.10)
                ax.set_yticks([0,.5,1])
            for cheb in ((True,) if row else (False, True)):
                j = np.arange(1,n//2+1)
                u = (5*np.sin(np.pi*j/(n+1)) if cheb else 10*j/n)**2
                e = -t*f*np.prod((u-t[:,None])/(1+u),axis=1)
                line(ax,x,f-e,BLUE if cheb else ORANGE,1.9)
            line(ax,x,f,INK,1.35,3)
    save(fig,"runge-nodes")

    fig,ax = chart()
    ticks(ax)
    x = np.linspace(-1,1,321)
    ax.set(xlim=(-1.06,1.06), ylim=(-.21,1.1), xticks=[-1,-.5,0,.5,1], yticks=[0,.25,.5,.75,1])
    for i,(y,c) in enumerate([(x*(x-1)/2,BLUE),(1-x*x,INK),(x*(x+1)/2,ORANGE)]):
        line(ax,x,y,c,2.2)
        dot(ax,i-1,1,c,8)
    for xx in (-1,0,1):
        dot(ax,xx,0,INK,6)
    label(ax,-.84,.55,"L_0",BLUE)
    label(ax,0,.80,"L_1")
    label(ax,.84,.55,"L_2",ORANGE)
    save(fig,"lagrange-basis")

    fig,ax = chart()
    ticks(ax)
    x = np.linspace(0,1,321)
    ax.set(xlim=(-.025,1.04),ylim=(-.24,1.075),xticks=[0,.25,.5,.75,1],yticks=[0,.25,.5,.75,1])
    line(ax,x,x,ORANGE,2.0)
    line(ax,x,x**5,INK,2.1)
    line(ax,x,x*x*(3*x-2),BLUE,2.2)
    for u in (0,1):
        dot(ax,u,u,INK,8)
    label(ax,.35,.53,"p_1=x",ORANGE)
    label(ax,.82,.055,"p_3",BLUE)
    label(ax,.62,.215,"x^5")
    save(fig,"hermite-contact")

    fig, ax = chart(6.6,3.8)
    ticks(ax)
    ax.set_xscale('log')
    ax.set_yscale('log')
    ax.set(xlim=(1e-6,1),ylim=(1e-13,1),yticks=10.**np.arange(-12,1,3))
    ax.minorticks_off()
    h = np.geomspace(1e-6,1,301)
    trunc,noise = h*h/6,1e-9/h
    line(ax,h,trunc,BLUE,1.6)
    line(ax,h,noise,ORANGE,1.6)
    line(ax,h,trunc+noise,INK,2.3,4)
    h0 = (3e-9)**(1/3)
    line(ax,[h0,h0],[1e-13,h0*h0/2],INK,.85)
    dot(ax,h0,h0*h0/2,INK,8)
    label(ax,1.3e-5,1e-8,r"\frac{h^2}{6}",BLUE,16)
    label(ax,.062,1e-6,r"\frac{10^{-9}}{h}",ORANGE,16)
    label(ax,h0*1.65,1.4e-11,"h_*",INK,16)
    label(ax,h0,4e-5,"B(h)",INK,16)
    save(fig,"difference-step")

    fig, axs = plt.subplots(1,2,figsize=(8,3.45))
    fig.subplots_adjust(left=.01,right=.99,bottom=.02,top=.995,wspace=.01)
    for ax,union in zip(axs,(False,True)):
        ax.set(xlim=(-3.84,3.84),ylim=(-3.18,3.18),aspect='equal')
        ax.set_axis_off()
        x = np.linspace(-3.5 if union else -1.5,3.5 if union else 1.5,801)
        d = np.maximum(abs(x)-1,0) if union else abs(x)+1
        y = np.sqrt(np.maximum(0,2.5**2-d**2))
        color = ORANGE if union else BLUE
        ax.fill_between(x,-y,y,color=color,alpha=.095)
        line(ax,x,y,color,2.1)
        line(ax,x,-y,color,2.1)
        line(ax,[-1,1],[0,0],INK,1.5)
        for xx in [-1,1]:
            dot(ax,xx,0,INK,6)
            label(ax,xx,-.42,str(xx),INK,14)
        start,end = (1,3.5) if union else (-1,1.5)
        line(ax,[start,end],[0,0],color,1.35)
        label(ax,(start+end)/2,.43,"K",color,15)
        label(ax,0,1.39,r"\bigcup" if union else r"\bigcap",color,19)
    save(fig,"contour-domains")


def quadrature_figures():
    from fractions import Fraction as F

    def save(fig, name):
        export(fig, name)
        path = WEB / (name + ".svg")
        path.write_text("".join(line.rstrip() + "\n" for line in path.read_text().splitlines()))

    def chart(rows=1, cols=1, h=3.8, w=7.2, **kwargs):
        fig, plots = plt.subplots(rows, cols, figsize=(w,h), layout="constrained", **kwargs)
        for ax in np.ravel(plots):
            ax.spines[['top','right']].set_visible(False)
            ax.tick_params(colors=INK, labelsize=12)
            ax.set_axisbelow(True)
            ax.grid(axis="y", color=INK, alpha=.13, lw=.7)
        return fig, plots

    # Integrate the cardinal polynomials exactly on [0,n], then normalize.
    def weights(n):
        for i in range(n+1):
            c = [F(1)]
            for j in range(n+1):
                if i == j:
                    continue
                c = [(a-b*j)/(i-j) for a,b in zip([F(0)]+c, c+[F(0)])]
            yield sum(x*n**k/(k+1) for k,x in enumerate(c))

    fig, plots = chart(1,2,3.3,7.5,sharey=True)
    for ax,n in zip(plots,[2,8]):
        w = np.array(list(weights(n)),float)
        x = np.linspace(-1,1,n+1)
        ax.axhline(0,color=INK,lw=1)
        ax.bar(x,w,width=.13,color=[ORANGE if t<0 else BLUE for t in w])
        ax.set(xticks=[-1,-.5,0,.5,1],ylim=(-.21,.72),xlim=(-1.16,1.16))
        ax.set_title(r"$n="+str(n)+r"$",fontsize=16)
    plots[0].set_ylabel(r"$w_k/2$")
    save(fig,"cotes-weights")

    x = np.linspace(-1,1,301)
    fig,(a,b) = chart(2,1,5,7.2,sharex=True)
    for ax in (a,b):
        ax.axhline(0,color=INK,lw=.85)
        ax.set(xlim=(-1,1),xticks=[-1,-.5,0,.5,1])
    a.plot(x,x**4-x**2,color=BLUE,lw=2.2,label=r"$x^4-x^2$")
    a.plot(x,x**3-x,"--",color=ORANGE,lw=2.2,label=r"$x^3-x$")
    a.legend(frameon=False,fontsize=14,loc="upper right")
    a.set(yticks=[-.4,-.2,0,.2,.4],ylim=(-.46,.48))
    y = -(1-np.abs(x))**3*(1+3*np.abs(x))/72
    b.fill_between(x,y,0,color=BLUE,alpha=.09)
    b.plot(x,y,color=BLUE,lw=2.2)
    b.set(ylim=(-.016,.0015),yticks=[-.015,-.01,-.005,0])
    label(b,0,-.004,r"K(t)",BLUE)
    save(fig,"simpson-kernel")

    fig, ax = chart(h=4)
    ns = np.arange(1,16)
    values = [float(sum(10*w/(1+F(10*i-5*n,n)**2)
                  for i,w in enumerate(weights(n)))) for n in range(1,16)]
    trap = [10/n*(1/26+sum(1/(1+(10*i/n-5)**2) for i in range(1,n))) for n in ns]
    ax.axhline(2*np.arctan(5),ls="--",color=INK,lw=1.1,label=r"$2\arctan 5$")
    ax.axhline(0,color=INK,lw=.8)
    ax.plot(ns,values,"o-",color=ORANGE,lw=2,label=r"$I_n$")
    ax.plot(ns,trap,"s-",mfc="white",color=BLUE,lw=1.8,label=r"$T(n)$")
    ax.set(xlim=(.6,15.5),ylim=(-.85,8.5),xticks=ns,yticks=[0,2,4,6,8])
    ax.legend(ncol=3,loc="upper center",frameon=False,fontsize=14)
    label(ax,9.85,-.43,r"-0.31294",ORANGE,13)
    save(fig,"runge-integral")

    fig, plots = chart(2,1,5.15,7.3,sharex=True)
    f = lambda x:1/(1+x*x)
    t = np.linspace(0,1,201)
    for k,ax in enumerate(plots):
        ax.set(xlim=(-.03,1.03),ylim=(.365,1.085),xticks=np.arange(5)/4,yticks=[.5,.75,1])
        for i in range(4):
            left,right = i/4,(i+1)/4
            xx = left+t/4
            y = (1-t)*f(left)+t*f(right)
            if k:
                y += 4*t*(1-t)*(f((left+right)/2)-(f(left)+f(right))/2)
            ax.plot(xx,y,color=ORANGE,lw=3)
        for a in np.arange(5)/4:
            ax.plot([a,a],[.47 if k else .365,f(a)],color=INK,lw=.8,alpha=.55)
        ax.plot(t,f(t),color=BLUE,lw=1.3)
        xs = np.linspace(0,1,9 if k else 5)
        ax.scatter(xs,f(xs),s=35,c=ORANGE,edgecolor="white",lw=.6,zorder=5)
        label(ax,.85,.97,"S(8)" if k else "T(4)",INK,16)
        if k:
            for i,w in enumerate([1,4,2,4,2,4,2,4,1]):
                label(ax,i/8,.422,str(w),INK,13)
    save(fig,"composite-panels")

    fig, plots = chart(2,2,4.85,7.5)
    q = [-x,1/6-x*x/2,(x-x**3)/6,-x**4/24+x*x/12-7/360]
    for i,(ax,y) in enumerate(zip(plots.ravel(),q),1):
        ax.axhline(0,color=INK,lw=.8)
        ax.axvline(0,color=INK,lw=.65)
        ax.set(xticks=[-1,0,1],xlim=(-1.08,1.08))
        col = BLUE if i%2 else ORANGE
        ax.plot(x,y,color=col,lw=2.1)
        ax.scatter([-1,1],y[[0,-1]],s=32,color=col,zorder=4)
        ax.set_title(r"$q_"+str(i)+"(t)$",color=col,fontsize=15,pad=2)
    save(fig,"euler-polynomials")

    # Compare the final entry in each column at the same budget (65 samples).
    fig, ax = chart(h=3.85)
    for f,I,c,symbol,name in [
            (lambda x:np.exp(-2*x)/(1+4*x),.2204582193583175,BLUE,"o",r"$e^{-2x}/(1+4x)$"),
            (np.cbrt,.75,ORANGE,"s",r"$x^{1/3}$")]:
        v = []
        for m in [4,8,16,32,64]:
            y = f(np.linspace(0,1,m+1))
            v.append(((y[0]+y[-1])/2+sum(y[1:-1]))/m)
        errs = [abs(v[-1]-I)]
        for k in range(1,5):
            v = [(4**k*b-a)/(4**k-1) for a,b in zip(v,v[1:])]
            errs.append(abs(v[-1]-I))
        ax.semilogy(range(5),errs,marker=symbol,color=c,lw=2,label=name)
    ax.set(xticks=range(5),xlabel=r"$k$",ylabel=r"$|I-T_k(64/2^k)|$",
           yticks=[10.**i for i in range(-10,-1,2)],ylim=(1e-10,7e-3))
    ax.legend(frameon=False,fontsize=14,loc="lower left")
    save(fig,"romberg-error")

    fig,ax = chart(h=3.35)
    x = np.linspace(0,1,801)
    ax.plot(x,np.cos(16*np.pi*x),lw=1.7,color=BLUE)
    for d,y,col,marker in [(0,1,ORANGE,"o"),(.5,-1,BLUE,"s")]:
        nodes = (np.arange(8 if d else 9)+d)/8
        ax.scatter(nodes,np.full_like(nodes,y),s=50,zorder=5,c=col,marker=marker)
    ax.axhline(0,color=INK,lw=.8)
    ax.set(xlim=(-.025,1.025),ylim=(-1.3,1.3),yticks=[-1,0,1],xticks=np.arange(5)/4)
    save(fig,"aliasing-grid")


def comparison_tools():
    def chart(two=False):
        fig, plots = plt.subplots(1, 2 if two else 1, figsize=(7.5 if two else 6.9, 3.65),
                                  layout="constrained", sharey=True)
        for ax in np.ravel(plots):
            ax.spines[['top','right']].set_visible(False)
            ax.tick_params(colors=INK, labelsize=12)
            ax.set_axisbelow(True)
            ax.grid(axis="y", color=INK, alpha=.14, lw=.75)
        return fig, plots

    def save(fig, name):
        export(fig, name)
        path = WEB / (name + ".svg")
        path.write_text("".join(line.rstrip() + "\n" for line in path.read_text().splitlines()))

    def key(ax, count):
        ax.legend(loc="lower center", bbox_to_anchor=(.5, 1.005), ncol=count,
                  frameon=False, fontsize=14, columnspacing=1.1, handlelength=1.6,
                  borderaxespad=.05, handletextpad=.38)

    return chart, save, key


def minimax_figures():
    chart, save, key = comparison_tools()
    x = np.linspace(-1, 1, 321)
    fig, ax = chart()
    ax.plot(x, x*x-1, color=ORANGE, lw=2.1, label=r"$x^2-1$")
    ax.plot(x, x*x-.5, color=BLUE, lw=2.4, label=r"$x^2-1/2$")
    ax.axhline(0, color=INK, lw=1)
    for t in (-1,0,1):
        dot(ax, t, t*t-.5, BLUE, 8)
    ax.set(xticks=[-1,-.5,0,.5,1], yticks=[-1,-.5,0,.5], ylim=(-1.08,.59))
    key(ax, 2)
    save(fig, "line-errors")

    fig, ax = chart()
    ax.plot([-1,0,1], [0,1,0], color=BLUE, lw=2.2, label=r"$1-|x|$")
    ax.plot([-1,-1/16,0,1/16,1], [0,0,2,0,0], color=ORANGE, lw=2.2,
            label=r"$2\,\max\{1-16|x|,0\}$")
    ax.set(xticks=[-1,-.5,0,.5,1], yticks=[0,.5,1,1.5,2], ylim=(-.09,2.08))
    key(ax, 2)
    save(fig, "norm-peaks")

    fig, ax = chart()
    t = np.linspace(0,1,401)
    ax.plot(t, 1+t*t, color=BLUE, lw=2.4, label=r"$f(x)=1+x^2$")
    ax.plot([0,1],[1.5,1.5], color=ORANGE, lw=2.2, label=r"$p_0=3/2$")
    for j in (0,1):
        ax.annotate("", (j,1+j), (j,1.5), arrowprops=dict(arrowstyle="<->", lw=1.35, color=INK))
        dot(ax,j,1+j,BLUE,8)
        label(ax,.07+.86*j,1.25+.5*j,r"\frac{1}{2}")
    ax.set(xticks=[0,.25,.5,.75,1], yticks=[1,1.25,1.5,1.75,2], ylim=(.94,2.06))
    key(ax,2)
    save(fig, "minimax-constant")

    fig, ax = chart()
    a = 4*t
    e = np.interp(a, range(5), [-1,1,-.5,.75,-1])
    ax.plot(a, e, color=BLUE, lw=2.3, label=r"$e(x)$")
    ax.plot(a, e+(a-.5)*(a-1.5)/20, color=ORANGE, lw=2.3,
            label=r"$e(x)+(x-1/2)(x-3/2)/20$")
    ax.axhline(0, color=INK, lw=.85)
    for j,y in enumerate([-1,1,-.5,.75,-1]):
        dot(ax,j,y,BLUE,7.5)
        label(ax,j,y+(.345 if j==3 else .135 if y>0 else -.135),
              [r"P_0",r"P_1","Q","R",r"P_2"][j],BLUE,14)
    ax.set(xticks=[0,.5,1,1.5,2,3,4], yticks=[-1,-.5,0,.5,1], ylim=(-1.28,1.28))
    key(ax,2)
    save(fig, "minimax-perturb")

    fig, ax = chart()
    slope = exp(1)-1
    d = log(slope)
    gap = 1+slope*d-exp(d)
    ax.plot(t, np.exp(t), color=INK, lw=2, label=r"$e^x$")
    ax.plot(t, 1+slope*t, color=ORANGE, lw=1.6, label=r"$\ell$")
    ax.plot(t, 1+slope*t-gap, color=ORANGE, lw=1.6, ls="--", label=r"$\ell-D$")
    ax.plot(t, 1+slope*t-gap/2, color=BLUE, lw=2.5, label=r"$\ell-D/2$")
    for j,dx,dy,name in [(0,0,.16,"P"), (1,-.055,.07,"Q"), (d,.06,-.06,"R")]:
        dot(ax,j,exp(j),INK,7)
        label(ax,j+dx,exp(j)+dy,name,INK,15)
    ax.set(xticks=[0,.25,d,.75,1], xticklabels=["0","0.25","$d$","0.75","1"],
           yticks=[1,1.5,2,2.5], ylim=(.68,2.91))
    key(ax,4)
    save(fig, "minimax-chord")

    fig, plots = chart(True)
    for k,ax in enumerate(plots):
        for n,color in zip(range(k,6,2),[INK, ORANGE, BLUE]):
            ax.plot(x, np.cos(n*np.arccos(x)), color=color, lw=2,
                    label=rf"$T_{n}$")
        ax.set(xticks=[-1,-.5,0,.5,1], yticks=[-1,-.5,0,.5,1], ylim=(-1.1,1.1))
        key(ax,3)
    save(fig,"chebyshev-parity")

    fig, ax = chart()
    # Solve alternation by exchange. Locate the four interior stationary
    # points of each error by bisection within the extrema of T5.
    nodes = (1-np.cos(np.arange(6)*np.pi/5))/2
    roots5 = (1-np.cos((np.arange(5)+.5)*np.pi/5))/2
    def error(coef, x):
        return np.exp(2*x)-np.polynomial.polynomial.polyval(x,coef)
    def extreme_points(coef):
        def derivative(x):
            return 2*np.exp(2*x)-np.polynomial.polynomial.polyval(x,np.arange(1,5)*coef[1:])
        lo,hi = roots5[:-1].copy(),roots5[1:].copy()
        assert np.all(derivative(lo)*derivative(hi)<0)
        for _ in range(50):
            mid = (lo+hi)/2
            keep = derivative(lo)*derivative(mid)>0
            lo,hi = np.where(keep,mid,lo),np.where(keep,hi,mid)
        return np.r_[0,(lo+hi)/2,1]
    for _ in range(7):
        matrix = np.column_stack([np.vander(nodes,5,increasing=True),(-1.)**np.arange(6)])
        best = np.linalg.solve(matrix,np.exp(2*nodes))[:-1]
        nodes = extreme_points(best)
    interp = np.linalg.solve(np.vander(roots5,5,increasing=True),np.exp(2*roots5))
    ax.plot(t, 1000*error(interp,t), color=ORANGE, lw=1.9, label=r"$10^3(f-I_4 f)$")
    ax.plot(t, 1000*error(best,t), color=BLUE, lw=2.5, label=r"$10^3(f-p_4^*)$")
    for j in nodes:
        dot(ax,j,1000*error(best,j),BLUE,6)
    ax.axhline(0,color=INK,lw=.8)
    ax.set(xticks=[0,.2,.4,.6,.8,1], yticks=[-1.5,-1,-.5,0,.5,1,1.5], ylim=(-1.85,1.9))
    key(ax,2)
    save(fig,"chebyshev-errors")

    fig,ax = chart()
    u = np.abs(2*t-1)
    ax.plot(t, -.5*(1-u)**2,color=ORANGE,lw=2.1,label=r"$f-B_2f$")
    ax.plot(t, u-u*u-1/8,color=BLUE,lw=2.4,label=r"$f-q$")
    ax.axhline(0,color=INK,lw=.8)
    for j in range(5):
        dot(ax,j/4,(-1)**(j+1)/8,BLUE,7)
    ax.set(xticks=np.arange(5)/4,yticks=np.arange(-4,2)/8,
           yticklabels=[r"$-1/2$",r"$-3/8$",r"$-1/4$",r"$-1/8$","0",r"$1/8$"],
           ylim=(-.54,.16))
    key(ax,2)
    save(fig,"bernstein-cusp")


def projection_figures():
    chart, save, key = comparison_tools()
    x = np.linspace(-1,1,401)
    fig,ax = chart()
    ax.plot(x,x*x,color=INK,lw=2.3,label=r"$x^2$")
    ax.axhline(.5,color=INK,lw=1.4,ls="--",label=r"$1/2$")
    ax.axhline(1/3,color=BLUE,lw=2.3,label=r"$1/3$")
    ax.plot(x,(1+2*x)/5,color=ORANGE,lw=2.5,label=r"$(1+2x)/5$")
    ax.set(xticks=[-1,-.5,0,.5,1],yticks=[-.2,0,.2,.4,.6,.8,1])
    key(ax,4)
    save(fig,"weighted-line")

    fig,plots = chart(True)
    c = 1+np.expm1(-100)/100
    for ax,end in zip(plots,[1,.06]):
        t = np.linspace(0,end,601)
        ax.plot(t,-np.expm1(-100*t),color=BLUE,lw=2.4,label=r"$f$")
        ax.axhline(c,color=ORANGE,lw=1.6,label=r"$c_2$")
        ax.axhline(.5,color=ORANGE,ls="--",lw=1.8,label=r"$c_\infty$")
        ax.set(xlim=(-.02*end,1.025*end),xticks=np.linspace(0,end,4 if end<1 else 5),
               yticks=[0,.25,.5,.75,1],ylim=(-.03,1.06))
        key(ax,3)
    for h in (c,.5):
        dot(plots[1],-np.log1p(-h)/100,h,ORANGE,7)
    save(fig,"boundary-layer")

    fig,ax = chart()
    for k,col,style in [(0,INK,":"),(1,INK,"--"),(2,BLUE,"-"),(3,ORANGE,"-")]:
        ax.plot(x,np.polynomial.legendre.legval(x,[0]*k+[1]),color=col,
                lw=1.65 if k<2 else 2.3,ls=style,label=rf"$L_{k}$")
    ax.axhline(0,color=INK,lw=.8)
    for r in (-1,1):
        dot(ax,r/sqrt(3),0,BLUE,8)
        dot(ax,r*sqrt(.6),0,ORANGE,8)
    dot(ax,0,0,ORANGE,8)
    ax.set(xticks=[-1,-.5,0,.5,1],yticks=[-1,-.5,0,.5,1],ylim=(-1.08,1.08))
    key(ax,4)
    save(fig,"legendre-first")

    fig,ax = panel((-.4,6.1),(-.45,3.55))
    xy = np.array([[.6,.75],[2.4,.75],[4.75,.75],[2.4,3]])
    ax.fill([-.2,4.95,5.9,.75],[-.1,-.1,1.52,1.52],color=BLUE,alpha=.045)
    line(ax,[-.2,4.95,5.9,.75,-.2],[-.1,-.1,1.52,1.52,-.1],BLUE,1.2)
    # The in-plane segment p_n q and the residual are perpendicular.
    line(ax,[.6,2.4],[.75,.75],INK,1.5)
    line(ax,[2.4,4.75],[.75,.75],BLUE,2.2)
    line(ax,[2.4,2.4],[.75,3],ORANGE,2.4)
    line(ax,[2.4,4.75],[3,.75],INK,1.8)
    line(ax,[2.4,2.61,2.61],[.97,.97,.75],INK,1.25)
    for (u,v),name in zip(xy,["0","p_n","q","f"]):
        dot(ax,u,v,INK,7)
        label(ax,u,v+(.28 if name=="f" else -.33),name)
    label(ax,1.76,2.08,r"f-p_n",ORANGE,19)
    label(ax,4.12,2.17,r"f-q",INK,18)
    label(ax,5.32,1.19,r"P_n",BLUE,19)
    save(fig,"projection-triangle")

    # Use independent quadrature in the orthogonal bases. The minimax
    # comparison curve uses the certified coefficients in section 8.5.
    t = np.linspace(0,1,501)
    coeff = [1.001485996604684,1.930266986262560,2.519655884907139,
             .015726975663928,1.920434258887655]
    best = np.polynomial.polynomial.polyval(t,coeff)
    for kind,scale,name in [(np.polynomial.legendre,3.55,"legendre-error"),
                            (np.polynomial.chebyshev,1.85,"chebyshev-weight")]:
        leg = kind is np.polynomial.legendre
        nodes,weights = (kind.leggauss if leg else kind.chebgauss)(48)
        basis = kind.legvander if leg else kind.chebvander
        v = basis(nodes,4)
        gamma = (v.T @ (weights*np.exp(1+nodes))) / ((v*v).T @ weights)
        proj = basis(2*t-1,4) @ gamma
        fig,ax = chart()
        ax.plot(t,1000*(np.exp(2*t)-best),color=BLUE,lw=2.2,label=r"$10^3(f-p_4^*)$")
        ax.plot(t,1000*(np.exp(2*t)-proj),color=ORANGE,lw=2.3,ls=(0,(4,2)),
                label=r"$10^3(f-p_4)$" if leg else r"$10^3(f-p_{4,w})$")
        ax.axhline(0,color=INK,lw=.8)
        ax.set(xticks=np.arange(6)/5,ylim=(-scale,scale))
        key(ax,2)
        save(fig,name)


def gauss_figures():
    chart, save, key = comparison_tools()
    a, b = .5-1/sqrt(12), .5+1/sqrt(12)
    x = np.unique(np.r_[np.linspace(0,1,301), a, b])
    fig, ax = chart()
    y = (x-.5)**2
    ax.plot(x,y,color=BLUE,lw=2.4,label=r"$(x-1/2)^2$")
    ax.axhline(1/12,color=ORANGE,lw=2.1,label=r"$1/12$")
    for col, where in [(BLUE,y>1/12),(ORANGE,y<1/12)]:
        ax.fill_between(x,y,1/12,where=where,interpolate=True,color=col,alpha=.16)
    for u in (a,b):
        ax.vlines(u,0,1/12,color=INK,lw=.85)
        dot(ax,u,1/12,ORANGE,9)
    ax.set(xticks=[0,a,.5,b,1],xticklabels=['0',r'$1/2-1/\sqrt{12}$',r'$1/2$',r'$1/2+1/\sqrt{12}$','1'],
           ylim=(0,.26),yticks=np.arange(4)/12,yticklabels=['0',r'$1/12$',r'$1/6$',r'$1/4$'])
    key(ax,2)
    save(fig,'gauss-1')

    fig, ax = chart()
    y = 3*(x-b)**2*(x-a)
    ax.axhline(0,color=INK,lw=.8)
    ax.plot(x,y,color=BLUE,lw=2.5,label=r'$K_0(x)=3(x-x_1)^2(x-x_0)$')
    for col, where in [(BLUE,y>=0),(ORANGE,y<=0)]:
        ax.fill_between(x,y,0,where=where,color=col,alpha=.2)
    for u in (a,b):
        dot(ax,u,0,ORANGE,9)
    ax.set(xticks=[0,a,.5,b,1],xticklabels=['0',r'$x_0$',r'$1/2$',r'$x_1$','1'])
    key(ax,1)
    save(fig,'gauss-2')

    fig, ax = chart()
    ax.axhline(0,color=INK,lw=.9)
    for u,v,col,legend in [(a,b,BLUE,r'$w(x)=1$'),
                           ((15-sqrt(106))/42,(15+sqrt(106))/42,ORANGE,r'$w(x)=-\ln x$')]:
        ax.plot(x,(x-u)*(x-v),color=col,lw=2.4,label=legend)
        for t in (u,v):
            dot(ax,t,0,col,9)
    ax.set(xticks=np.arange(6)/5,ylim=(-.11,.37))
    key(ax,2)
    save(fig,'gauss-3')

    fig, ax = chart()
    y = ((x-a)*(x-b))**2
    ax.plot(x,y,color=BLUE,lw=2.3,label=r'$(x^2-x+1/6)^2$')
    ax.fill_between(x,y,0,color=BLUE,alpha=.15)
    ax.axhline(0,color=INK,lw=.8)
    for u in (a,b):
        dot(ax,u,0,ORANGE,9)
    ax.set(xticks=[0,a,.5,b,1],xticklabels=['0',r'$x_0$',r'$1/2$',r'$x_1$','1'],
           ylim=(-.0015,.029),yticks=[0,1/144,1/72,1/48,1/36],
           yticklabels=['0',r'$1/144$',r'$1/72$',r'$1/48$',r'$1/36$'])
    key(ax,1)
    save(fig,'gauss-4')

    fig, ax = chart()
    ax.plot(x,x*x,color=BLUE,lw=2.5,label=r'$f(x)=x^2$')
    for j in (1,2):
        ax.axvline(j/3,color=INK,lw=1)
    for j in range(3):
        for u in ((j+a)/3,(j+b)/3):
            ax.vlines(u,0,u*u,color=ORANGE,lw=1.6)
            dot(ax,u,u*u,ORANGE,8)
            ax.plot(u,0,marker='|',color=ORANGE,ms=9,mew=2,clip_on=False)
    ax.set(xticks=np.arange(4)/3,xticklabels=['0',r'$1/3$',r'$2/3$','1'],ylim=(0,1.04))
    key(ax,1)
    save(fig,'gauss-5')

    fig, ax = chart()
    ax.axhline(0,color=INK,lw=.85)
    ax.plot(x,x*(x-2/3)**2,color=BLUE,lw=2.4,label=r'$x(x-2/3)^2$')
    ax.plot(x,x*(1-x),color=ORANGE,lw=2.4,label=r'$x(1-x)$')
    for u in (0,1):
        dot(ax,u,0,ORANGE,11)
    for u in (0,2/3):
        dot(ax,u,0,BLUE,7)
    ax.set(xticks=[0,1/3,2/3,1],xticklabels=['0',r'$1/3$',r'$2/3$','1'],ylim=(-.014,.265))
    key(ax,2)
    save(fig,'gauss-6')

    fig, ax = chart()
    t = np.linspace(0,7,421)
    for j,col,legend in [(0,BLUE,r'$e^{-x}$'),(1,ORANGE,r'$xe^{-x}$')]:
        ax.plot(t,t**j*np.exp(-t),color=col,lw=2.5,label=legend)
        ax.axvline(j+1,color=col,ls='--',lw=1.45)
        dot(ax,j+1,(j+1)**j*np.exp(-j-1),col,9)
    ax.set(xticks=np.arange(8),xlim=(-.03,7.05),ylim=(0,1.04))
    key(ax,2)
    save(fig,'gauss-7')


def spline_figures():
    chart, save, key = comparison_tools()

    def pair():
        fig, plots = plt.subplots(1, 2, figsize=(7.8, 3.35), layout="constrained")
        for ax in plots:
            ax.spines[['top', 'right']].set_visible(False)
            ax.tick_params(colors=INK, labelsize=12)
            ax.grid(axis='y', color=INK, alpha=.14, lw=.75)
            ax.set_axisbelow(True)
        return fig, plots

    def spline(x, u, y, ends=(0., 0.)):
        # Interpolate second derivatives linearly, with specified endpoint values.
        h = np.diff(u)
        A = np.diag(2*(h[:-1]+h[1:])) + np.diag(h[1:-1], 1) + np.diag(h[1:-1], -1)
        b = 6*np.diff(np.diff(y)/h)
        b[0] -= h[0]*ends[0]
        b[-1] -= h[-1]*ends[1]
        M = np.r_[ends[0], np.linalg.solve(A, b), ends[1]]
        j = np.searchsorted(u[1:-1], x)
        t = (x-u[j])/h[j]
        return np.interp(x,u,y)+h[j]**2/6*(((1-t)**3-(1-t))*M[j]+(t**3-t)*M[j+1])

    u = np.array([0,.5,1])
    fig, (a,b) = pair()
    for ax, end in [(a,1.),(b,1/3)]:
        x = np.linspace(0,end,201)
        ax.plot(x,np.interp(x,u,u**3),color=INK,lw=1.7,ls='--',label=r'$s_L$')
        ax.plot(x,x**3,color=BLUE,lw=2.3,label=r'$x^3$')
        ax.plot(x,x*(1.5*x-.5),color=ORANGE,lw=2.3,label=r'$p$')
        ax.axhline(0,color=INK,lw=.75)
        for z in u[u<=end]:
            dot(ax,z,z**3,INK)
    a.set(xticks=u,xticklabels=['0',r'$1/2$','1'])
    b.set(xticks=[0,1/6,1/3],xticklabels=['0',r'$1/6$',r'$1/3$'],
          yticks=[-1/24,0,1/24,1/12],yticklabels=[r'$-1/24$','0',r'$1/24$',r'$1/12$'],ylim=(-.055,.09))
    dot(b,1/6,-1/24,ORANGE,9)
    key(a,3)
    b.set_title(r'$0\leq x\leq 1/3$',fontsize=15)
    save(fig,'spline-1')

    fig, (a,b) = pair()
    x = np.linspace(0,1,301)
    u = np.linspace(0,1,4)
    f = np.exp(-3*x)
    y = np.exp(-3*u)
    L = np.interp(x,u,y)
    a.plot(x,f,color=BLUE,lw=2.4,label=r'$e^{-3x}$')
    a.plot(u,y,color=ORANGE,lw=2.1,label=r'$s_L$')
    b.fill_between(x,0,L-f,color=ORANGE,alpha=.17)
    b.plot(x,L-f,color=ORANGE,lw=2.3,label=r'$s_L-e^{-3x}$')
    for z,w in zip(u,y):
        dot(a,z,w,ORANGE)
        dot(b,z,0,INK,6)
    for ax in (a,b):
        ax.set(xticks=u,xticklabels=['0',r'$1/3$',r'$2/3$','1'])
        key(ax,2)
    save(fig,'spline-2')

    fig, a = chart()
    u = np.array([0,.25,.75,1])
    for i,c in enumerate([INK,ORANGE,BLUE,INK]):
        y = np.eye(4)[i]
        a.plot(u,y,color=c,lw=2.6 if i in [1,2] else 1.4,ls='-' if i in [1,2] else '--')
        dot(a,u[i],1,c,8)
        label(a,u[i],1.11,r'\varphi_'+str(i),color=c)
    a.set(xticks=u,xticklabels=['0',r'$1/4$',r'$3/4$','1'],yticks=[0,.5,1],ylim=(-.04,1.22))
    save(fig,'spline-3')

    fig, (a,b) = pair()
    x = np.linspace(0,1,401)
    u = np.array([0,.5,1])
    s = spline(x,u,u**3)
    a.plot(x,x**3,color=BLUE,lw=2.3,label=r'$x^3$')
    a.plot(x,s,color=ORANGE,lw=2.1,label=r'$s_2$')
    b.axhline(0,color=INK,lw=.8)
    b.plot(x,x**3-s,color=BLUE,lw=2.3,label=r'$x^3-s_2$')
    for z in u:
        dot(a,z,z**3,INK)
    for z in (.25,.75):
        dot(b,z,z**3-s[round(z*400)],ORANGE,9)
    for ax in (a,b):
        ax.set(xticks=np.arange(5)/4,xticklabels=['0',r'$1/4$',r'$1/2$',r'$3/4$','1'])
        key(ax,2)
    save(fig,'spline-4')

    fig, (a,b) = pair()
    x = np.linspace(0,5,601)
    u = np.linspace(0,5,4)
    y = 1/(1+u*u)
    dy = -2*u*y**2
    f = 1/(1+x*x)
    t = 3*x/5
    i = np.minimum(t.astype(int),2)
    t -= i
    H = (1-t)**2*((1+2*t)*y[i]+t*5/3*dy[i])+t**2*((3-2*t)*y[i+1]+(t-1)*5/3*dy[i+1])
    a.plot(x,f,color=BLUE,lw=2.4,label=r'$f$')
    a.plot(x,H,color=ORANGE,lw=2.1,label=r'$s_H$')
    for z,w in zip(u,y):
        dot(a,z,w,INK)
    b.axhline(0,color=INK,lw=.75)
    for s,c,name,ls in [(np.interp(x,u,y),INK,'L','--'),(spline(x,u,y),BLUE,'2','-'),(H,ORANGE,'H','-')]:
        b.plot(x,f-s,color=c,lw=1.8,ls=ls,label='$f-s_'+name+'$')
    for ax in (a,b):
        ax.set(xticks=u,xticklabels=['0',r'$5/3$',r'$10/3$','5'])
    key(a,2)
    b.legend(loc='lower center',bbox_to_anchor=(.5,1.005),frameon=False,ncol=3,fontsize=12,
             handlelength=1.35,columnspacing=.7,handletextpad=.2,borderaxespad=.05)
    save(fig,'spline-5')

    fig, (a,b) = pair()
    x = np.linspace(-1,1,201)
    a.plot(x,np.maximum(x,0),color=ORANGE,lw=2.2,label=r'$x_+$')
    a.plot(x,np.maximum(x,0)**3,color=BLUE,lw=2.3,label=r'$x_+^3$')
    z = np.abs(2*x)
    y = np.where(z<=1,1-1.5*z**2+.75*z**3,(2-z)**3/4)
    b.plot(2*x,y,color=BLUE,lw=2.4,label=r'$\psi_k$')
    for j in range(0,len(x),50):
        dot(b,2*x[j],y[j],ORANGE,9)
    a.set(xticks=[-1,0,1])
    b.set(xticks=[-2,-1,0,1,2],yticks=np.arange(5)/4)
    key(a,2)
    key(b,1)
    save(fig,'spline-6')

    fig, a = chart()
    a.axhline(0,color=INK,lw=.75)
    x = np.linspace(0,1,641)
    for m,c in [(4,BLUE),(8,ORANGE)]:
        u = np.linspace(0,1,m+1)
        a.plot(x,(spline(x,u,u*u)-x*x)*m*m,color=c,lw=2.1,label=f'$m={m}$')
        for z in u:
            dot(a,z,0,c,6)
    a.set(xticks=np.arange(9)/8,xticklabels=['0',r'$1/8$',r'$1/4$',r'$3/8$',r'$1/2$',r'$5/8$',r'$3/4$',r'$7/8$','1'],
          ylabel=r'$(s_2-x^2)/h^2$')
    key(a,2)
    save(fig,'spline-7')



def ode_figures():
    chart, save, key = comparison_tools()
    fig, ax = chart()
    c = np.linspace(0, 4, 401)
    F = lambda z: np.log1p(2*z*(1+z))/(2*(1+z))
    top = 1.71421752705998
    ax.plot(c, F(c), color=BLUE, lw=2.2)
    ax.vlines(top, 0, F(top), color=ORANGE, lw=1.1)
    dot(ax, top, F(top), ORANGE, 8)
    label(ax, top, .481, r'(1.7142,\ 0.4297)', size=15)
    ax.set(xlim=(0,4), ylim=(0,.52), xticks=[0,1,2,3,4], xlabel=r'$C$', ylabel=r'$F(C)$')
    save(fig, 'picard-iterates')

    def y(x):
        return (1-x)*(2-x)/(1+x)

    def g(x):
        return ((((x-6)*x+12)*x-14)*x+9)/(1+x)**2

    def solve(method,n):
        h = 1.6/n
        values = [2.]
        for i in range(n):
            u, x = values[-1], i*h
            a = u*u-g(x)
            if method == 0:
                v = u+h*a
            elif method == 1:
                b = u+h*(a-g(x+h))/2
                v = 2*b/(1+sqrt(1-2*h*b))
            else:
                b = (u+h*a/2)**2-g(x+h/2)
                c = (u+h*b/2)**2-g(x+h/2)
                d = (u+h*c)**2-g(x+h)
                v = u+h*(a+2*b+2*c+d)/6
            values.append(v)
        return np.array(values)

    t = np.linspace(0,1.6,401)
    for index,counts,name in [(0,[8,16,32],'euler-tangents'), (1,[4,8],'implicit-step')]:
        fig, ax = chart()
        ax.plot(t,y(t),color=BLUE,lw=2,label=r'$y(x)$')
        for n,color,marker in zip(counts,[ORANGE,INK,BLUE],['o','s','^']):
            x = np.linspace(0,1.6,n+1)
            ax.plot(x,solve(index,n),color=color,lw=.85,marker=marker,markersize=5,
                    markerfacecolor='white',markeredgewidth=1.15,label=rf'$h={1.6/n:g}$')
        ax.set(xlabel=r'$x$',ylabel=r'$y$',xticks=np.arange(5)*.4)
        key(ax,len(counts)+1)
        save(fig,name)

    fig, ax = chart()
    k = np.arange(2,8)
    n = 2**k
    h = 1/n
    ax.plot(k,np.log2(np.e-(1+h)**n),color=BLUE,marker='o',label=r'$\max\,|e_j|$')
    ax.plot(k,np.log2(np.exp(1-h)*(np.expm1(h)-h)),color=ORANGE,marker='s',label=r'$\max\,|hT_j|$')
    ax.set(xticks=k,xticklabels=n,xlabel=r'$N$',ylabel=r'$\log_2 E$')
    key(ax,2)
    save(fig,'ode-error')

    fig, ax = chart()
    n = 2**np.arange(3,9)
    for i,(color,marker,method) in enumerate([(ORANGE,'o','Euler'),(INK,'s','Trapezoid'),(BLUE,'^','RK4')]):
        errors = [log(abs(y(1.6)-solve(i,int(m))[-1])) for m in n]
        ax.plot(np.log2(n),errors,color=color,marker=marker,lw=1.7,label=method)
    ax.set(xticks=np.log2(n),xticklabels=n,xlabel=r'$N$',ylabel=r'$\ln|y(1.6)-y_N|$')
    key(ax,3)
    save(fig,'rk-stages')


def multistep_figures():
    def chart():
        fig, ax = plt.subplots(figsize=(6.2, 3.55), layout="constrained")
        ax.spines[["top", "right"]].set_visible(False)
        ax.tick_params(labelsize=14)
        return fig, ax


    def slopes():
        fig, ax = chart()
        s = np.linspace(-1, 1, 201)
        ax.fill_between(s, 1-s, 1+s*s, where=s >= 0, color=ORANGE, alpha=.18)
        ax.plot(s, 1+s*s, color=BLUE, lw=2.1, label=r"$g(s)=1+s^2$")
        ax.plot(s, 1-s, color=ORANGE, lw=2.1, label=r"$P(s)=1-s$")
        ax.scatter([-1, 0], [2, 1], color=INK, s=53, zorder=5)
        ax.text(.67, .90, r"$5/6$", ha="center")
        ax.set(xlabel="$s$", xticks=[-1, 0, 1], yticks=[0, 1, 2], ylim=(0, 2.18))
        ax.legend(ncol=2, loc="lower center", bbox_to_anchor=(.5, 1), frameon=False, fontsize=15)
        export(fig, "multistep-slopes")


    def zero_stability():
        fig, ax = chart()
        n = np.arange(11)
        ax.axhline(0, color=INK, lw=.7)
        ax.plot(n, (-1)**n*n, "s-", color=ORANGE, lw=1.5, label=r"$n(-1)^n$")
        ax.plot(n, (-1)**n, "o-", color=BLUE, lw=1.7, label=r"$(-1)^n$")
        ax.set(xlabel="$n$", xticks=n[::2], yticks=[-10, -5, 0, 5, 10], ylim=(-11, 11))
        ax.legend(ncol=2, loc="lower center", bbox_to_anchor=(.5, 1), frameon=False, fontsize=16)
        export(fig, "zero-stability")


    def order_family():
        fig, ax = chart()
        for lo, hi, color in [(.5, 2, BLUE), (2, 7, ORANGE)]:
            b = np.linspace(lo, hi, 241)
            ax.plot(b, 1/(2*b)-1/12, color=color, lw=2.3)
        ax.axhline(0, color=INK, lw=.85)
        ax.plot([0, 2, 2], [1/6, 1/6, 0], color=INK, lw=.75)
        ax.plot(2, 1/6, "o", mec=ORANGE, mfc="white", mew=2, ms=7)
        ax.plot(6, 0, "o", color=ORANGE, ms=7)
        ax.text(2.65, .56, r"$\dfrac{C_3}{\sigma(1)}=\dfrac{1}{2b}-\dfrac{1}{12}$", fontsize=19)
        ax.set(xlabel="$b$", xticks=[0, 1, 2, 3, 4, 5, 6, 7], xlim=(0, 7.1),
               yticks=[0, 1/6, .5, 1], yticklabels=["$0$", "$1/6$", "$1/2$", "$1$"], ylim=(-.09, 1.04))
        export(fig, "order-family")

    slopes()
    zero_stability()
    order_family()


def dahlquist_system_figures():
    chart, save, key = comparison_tools()
    fig, ax = chart()
    j = np.arange(2, 9)
    n = 2**j
    h = 1/n
    ax.plot(j, np.log2(h**2+h**5), color=ORANGE, lw=1.8, marker='s',
            label=r'$y_1=0$')
    ax.plot(j, np.log2((2/3)*h**4), color=BLUE, lw=1.8, marker='o',
            label=r'$y_1=y(h)$')
    ax.set(xticks=j, xticklabels=n, xlabel=r'$N$', ylabel=r'$\log_2 E_N$',
           yticks=np.arange(-32, 0, 4))
    key(ax, 2)
    save(fig, 'dahlquist-start')

    # Write u+iv for the state vector and apply the respective one-step factors.
    fig, axs = plt.subplots(1, 2, figsize=(7.5, 4.05), layout='constrained')
    theta = np.linspace(0, 2*np.pi, 361)
    for ax, factor, span, ticks, color, name in (
            (axs[0], 1-.5j, 3.65, [-3, 0, 3], ORANGE, 'Euler'),
            (axs[1], (1-.25j)/(1+.25j), 1.2, [-1, 0, 1], BLUE, 'Trapezoid')):
        ax.set(xlim=(-span, span), ylim=(-span, span), xticks=ticks, yticks=ticks,
               xlabel=r'$u$', ylabel=r'$v$', aspect='equal')
        ax.tick_params(colors=INK, labelsize=12)
        ax.spines[['top', 'right']].set_visible(False)
        ax.axhline(0, color=INK, alpha=.35, lw=.75)
        ax.axvline(0, color=INK, alpha=.35, lw=.75)
        ax.plot(np.cos(theta), np.sin(theta), color=INK, lw=1.35)
        z = factor**np.arange(13)
        assert np.max(np.abs([z.real, z.imag])) < span
        ax.plot(z.real, z.imag, color=color, lw=1.4, marker='o', markersize=4.5,
                markerfacecolor='white', markeredgewidth=1.25)
        ax.plot(z.real[-1], z.imag[-1], color=color, marker='o', markersize=6.5)
        ax.set_title(name, color=INK, fontsize=15)
    save(fig, 'system-rotation')


def stability_figures():
    def locus(k, t):
        u = 1 - np.exp(-1j * t)
        return sum(u**j / j for j in range(1, k + 1))


    def prepare(ax, xlim, ylim, title, xticks, yticks):
        ax.set(xlim=xlim, ylim=ylim, xticks=xticks, yticks=yticks)
        ax.set_aspect("equal", adjustable="box")
        ax.set_title(title, color=BLUE, fontsize=14, pad=4)
        ax.tick_params(labelsize=11, width=.7, length=3, pad=3)
        for spine in ax.spines.values():
            spine.set_color(INK)
            spine.set_linewidth(.7)
        ax.axhline(0, lw=.7, color=INK, zorder=2)
        ax.axvline(0, lw=.7, color=INK, zorder=2)


    def backward_differences():
        fig, panels = plt.subplots(2, 3, figsize=(9.1, 5.0))
        fig.subplots_adjust(left=.052, bottom=.074, right=.99, top=.936, wspace=.24, hspace=.43)
        t = np.linspace(0., np.pi * 2, 321)
        for k, (ax, r) in enumerate(zip(panels.flat, (1.25, 2.5, 4.5, 7.5, 13, 22)), 1):
            # All positive-real intercepts and both lobes fit in the same aspect ratio.
            scale = (1, 2, 4, 6, 10, 20)[k-1]
            prepare(ax, (-.62*r, 1.84*r), (-r, r), rf"$\mathrm{{BDF}}{k}$",
                    [0, scale, 2*scale], [-scale, 0, scale])
            z = locus(k, t)
            assert max(abs(z.imag)) < r and min(z.real) > -.62*r and max(z.real) < 1.84*r
            ax.plot(z.real, z.imag, color=BLUE, lw=1.8, zorder=3)
            ax.plot([-.62*r, 0], [0, 0], lw=2.3, color=ORANGE, zorder=3)
            ax.plot(0, 0, marker='o', ms=4, mfc='white', mec=BLUE, zorder=5)
        export(fig, "bdf-boundary")


    def fourth_orders():
        fig, panels = plt.subplots(1, 2, figsize=(7.5, 4.25))
        fig.subplots_adjust(left=.077, bottom=.125, right=.982, top=.913, wspace=.22)
        # The comparison uses identical scales and includes a slice of the right half-plane.
        for ax, title in zip(panels, (r"$\mathrm{BDF}4$", r"$\mathrm{RK}4$")):
            prepare(ax, (-5, 1), (-3.3, 3.3), title, [-5, -4, -3, -2, -1, 0, 1], [-3, -2, -1, 0, 1, 2, 3])
            ax.set_xlabel(r"$\mathrm{Re}\,z$", fontsize=13, labelpad=2)
        panels[0].set_ylabel(r"$\mathrm{Im}\,z$", fontsize=13, labelpad=2)
        p = locus(4, np.linspace(0., np.pi * 2, 801))
        panels[0].set_facecolor("#F9DCD1")
        panels[0].fill(p.real, p.imag, color="white", zorder=1)
        panels[0].plot(p.real, p.imag, lw=1.9, color=BLUE, zorder=3)
        panels[0].plot([0], [0], marker='o', ms=5, mfc="white", mec=BLUE, zorder=5)
        # Parameterize |R4(z)|=1 directly. Continue each simple root to its nearest
        # neighbor as the phase increases. Avoid raster masks and contour artifacts.
        segments = []
        for theta in np.linspace(0., 2*np.pi, 121):
            roots = np.roots([1, 4, 12, 24, 24*(1 - np.exp(1j*theta))])
            if segments:
                previous = segments[-1]
                order = np.argmin(abs(previous[:, None] - roots), axis=1)
                assert len(set(order)) == 4 and max(abs(roots[order] - previous)) < .1
                roots = roots[order]
            segments.append(roots)
        arcs = np.array(segments).T
        curve = [arcs[0]]
        unused = [1, 2, 3]
        while unused:
            j = min(unused, key=lambda i: abs(curve[-1][-1] - arcs[i, 0]))
            assert abs(curve[-1][-1] - arcs[j, 0]) < 1e-12
            curve.append(arcs[j])
            unused.remove(j)
        p = np.concatenate(curve)
        assert abs(p[-1]-p[0]) < 1e-12 and abs(p.real.min()+2.78529356)<1e-6
        assert np.max(np.abs(np.abs(1+p+p**2/2+p**3/6+p**4/24)-1)) < 1e-12
        panels[1].fill(p.real, p.imag, color="#F9DCD1", zorder=1)
        panels[1].plot(p.real, p.imag, lw=1.9, color=BLUE, zorder=3)
        panels[1].plot([-2.785293563405282, 0], [0, 0], "o", ms=5, mfc="white", mec=BLUE, zorder=5)
        export(fig, "rk-stability")

    backward_differences()
    fourth_orders()


def contractivity():
    chart, save, key = comparison_tools()
    fig, ax = chart()
    u = np.linspace(0, 2.2, 441)

    def inverse(t):
        # Unique real solution of x + x^3 = t.
        x = 2/np.sqrt(3)*np.sinh(np.arcsinh(1.5*np.sqrt(3)*t)/3)
        assert np.max(abs(x+x**3-t)) < 2e-14
        return x

    for v, color, name in [(inverse(u-u**3), ORANGE, 'Trapezoid'),
                           (2*inverse(u)-u, BLUE, 'Midpoint')]:
        ax.plot(u, v, color=color, lw=2.1, label=name)
        ax.scatter(u[[200, 400]], v[[200, 400]], color=color, edgecolor='white',
                   linewidth=.8, s=65, zorder=5)
    ax.axhline(0, color=INK, lw=.9)
    for x in (1, 2):
        ax.axvline(x, color=INK, lw=.7, alpha=.45)
    ax.set(xlabel=r'$u$', ylabel=r'$w$', xlim=(0, 2.2), ylim=(-2.25, .65),
           xticks=[0, .5, 1, 1.5, 2], yticks=[-2, -1.5, -1, -.5, 0, .5])
    key(ax, 2)
    save(fig, 'contractivity')


def boundary_figures():
    chart, save, key = comparison_tools()
    x = np.linspace(0, 1, 321)
    grid = np.linspace(0, 1, 9)
    fig, ax = chart()
    for slope in (.5, 1, 1.5):
        color = ORANGE if slope == 1 else BLUE
        ax.plot(x, x*(slope-x), color=color, lw=2.25, label=rf"$s={slope:g}$",
                ls='--' if slope < 1 else '-')
        dot(ax, 1, slope-1, color, 9)
    ax.axhline(0, color=INK, lw=.8)
    ax.set(xlabel='$x$', ylabel='$y$', xlim=(-.02, 1.04), ylim=(-.56, .64))
    key(ax, 3)
    save(fig, 'boundary-slopes')

    fig, ax = chart()
    ax.plot(x, x*(1-x), lw=2.1, color=BLUE)
    ax.plot(grid[2:7:2], (grid*(1-grid))[2:7:2], lw=2.3, color=ORANGE)
    for t in grid[::2]:
        dot(ax, t, t*(1-t), BLUE, 9)
    for t, sign in [(.36, '+'), (.64, '-')]:
        label(ax, t, .176, sign+r'1/4', INK)
    ax.set(xlabel='$x$', ylabel='$y$', xlim=(-.03, 1.03), ylim=(-.01, .28),
           xticks=grid[::2], yticks=[0, .0625, .125, .1875, .25],
           yticklabels=['0', '1/16', '1/8', '3/16', '1/4'])
    save(fig, 'boundary-chords')

    for name, curve, yname, expr in [
            ('boundary-barrier', x*(1-x), r'$|e_j|/h^2$', r'$x(1-x)$'),
            ('robin-error', .5*(1-x), r'$(Y_j-y_j)/h^2$', r'$(1-x)/2$')]:
        fig, ax = chart()
        ax.plot(x, curve, color=BLUE, lw=2.1, label=expr)
        ax.scatter(grid, curve[::40], color=ORANGE, s=60, edgecolor='white',
                   linewidth=.9, zorder=5, label=yname)
        ax.set(xlabel='$x$', xlim=(-.03, 1.03), xticks=grid[::2])
        key(ax, 2)
        save(fig, name)

    fig, ax = chart()
    fine = np.log1p(x)/np.log(2)
    conduct = 1+grid[1::2]
    Y = np.r_[0., np.cumsum(1/conduct)]
    Y /= Y[-1]
    assert np.ptp(conduct*np.diff(Y)) < 1e-15
    ax.plot(x, fine, color=BLUE, lw=2.8, label=r'$\ln(1+x)/\ln 2$')
    ax.plot(grid[::2], Y, color=ORANGE, lw=1.5, marker='o', ms=7, mec='white',
            label='$Y_j$')
    ax.set(xlabel='$x$', xlim=(-.02, 1.02), xticks=grid[::2])
    for t, val, slope in zip(grid[1::2], .5*(Y[1:]+Y[:-1]), 4*np.diff(Y)):
        label(ax, t+.012, val-.135, f'{slope:.3f}', INK, size=13)
    key(ax, 2)
    save(fig, 'flux-balance')

    fig, ax = chart()
    m = np.linspace(0, 16, 321)
    ax.plot(m, np.sinc(m/32)**2, color=BLUE, lw=2.2)
    ax.scatter(m[20:-1:20], np.sinc(m[20:-1:20]/32)**2, color=ORANGE, s=54,
               edgecolor='white', linewidth=.8, zorder=5)
    ax.set(xlabel='$m$', ylabel=r'$\Lambda_m/\lambda_m$', xlim=(0,16), ylim=(.39,1.04),
           xticks=[1,4,8,12,15], yticks=[.4,.5,.6,.7,.8,.9,1])
    save(fig, 'mesh-spectrum')

    # Error for y=x^6-x. The maximum lies at a node when n is even.
    fig, ax = chart()
    ax.plot(x, 1.5*x*(1-x), color=BLUE, lw=2.2, label=r'$3x(1-x)/2$')
    ax.axhline(.25, color=ORANGE, lw=1.9, ls='--', label=r'$1/4$')
    for t in grid:
        dot(ax, t, 1.5*t*(1-t), BLUE, 8)
    label(ax, .5, .411, '3/8', BLUE)
    ax.set(xlabel='$x$', ylabel=r'$e_j/h^4$', xlim=(-.02,1.02), ylim=(-.015,.45),
           xticks=grid[::2], yticks=[0,.125,.25,.375], yticklabels=['0','1/8','1/4','3/8'])
    key(ax, 2)
    save(fig, 'numerov-bound')


def shooting_figure():
    """§13.7 Draw the two shots and their endpoint map with identical colors."""
    n = 1024
    h = 2/n
    grid = np.linspace(-12., 0., 481)
    roots = np.array([-6.755684196706555, -.652516093084178])
    v = np.r_[grid, roots]
    y = np.ones_like(v)
    paths = [y[-2:]]
    for _ in range(n):
        a, b = v, y*y
        c, d = v+h*b/2, (y+h*a/2)**2
        e, f = v+h*d/2, (y+h*c/2)**2
        g, k = v+h*f, (y+h*e)**2
        y = y+h*(a+2*c+2*e+g)/6
        v = v+h*(b+2*d+2*f+k)/6
        paths.append(y[-2:])
    paths = np.array(paths)
    assert np.max(abs(paths[-1]-1)) < 1e-11
    assert np.max(abs(paths-paths[::-1])) < 1e-8
    fig, (left, right) = plt.subplots(1, 2, figsize=(8.4, 3.6))
    fig.subplots_adjust(left=.064, bottom=.19, right=.976, top=.875, wspace=.24)
    for ax, title, xlabel in [(left, r'$\psi(t)$', '$t$'), (right, '$y(x;t)$', '$x$')]:
        ax.spines[['top','right']].set_visible(False)
        ax.set_title(title, fontsize=17, pad=9)
        ax.tick_params(labelsize=12, length=3)
        ax.set_xlabel(xlabel, fontsize=16, labelpad=0)
    left.set(xlim=(-12.25,.25), ylim=(-2.1,7.45), xticks=[-12,-9,-6,-3,0],
             yticks=[-1,1,3,5,7])
    left.axhline(1, color=INK, lw=1)
    line(left, grid, y[:-2], BLUE, 2.1)
    right.set(xlim=(-1.06,1.06), ylim=(-4.45,1.45), xticks=[-1,-.5,0,.5,1],
              yticks=[-4,-3,-2,-1,0,1])
    right.axhline(0, color=INK, lw=.7)
    for j, color in enumerate((ORANGE, BLUE)):
        dot(left, roots[j], 1., color, 9)
        line(right, np.linspace(-1.,1.,n+1), paths[:,j], color, 2.1)
        dot(right, 0., paths[n//2,j], color, 8)
    for x in [-1., 1.]:
        dot(right, x, 1., INK)
    label(left, -5.9, 1.82, 't_{-}', ORANGE, 16)
    label(left, -2.0, 1.82, 't_{+}', BLUE, 16)
    label(right, 0., -3.48, 'm_{-}', ORANGE, 16)
    label(right, 0., 1.19, 'm_{+}', BLUE, 16)
    comparison_tools()[1](fig, 'shooting-branches')


def finite_element_figures():
    chart, save, key = comparison_tools()
    x = np.linspace(0,1,501)
    for name,nodes,values,curve,formula in [
        ('tent', [0,.5,1], [0,.25,0], x*(1-x), r'$x(1-x)$'),
        ('sine', np.linspace(0,1,5),
         (1+np.pi**2)*np.sin(np.arange(5)*np.pi/4)/(64*np.sin(np.pi/8)**2+(2+np.cos(np.pi/4))/3),
         np.sin(np.pi*x), r'$\sin(\pi x)$')]:
        fig, ax = chart()
        ax.plot(x, curve, color=BLUE, lw=2.4, label=formula)
        ax.plot(nodes,values,'o--',color=ORANGE,lw=2.2,ms=7,label=r'$u^h$')
        ax.set_xticks(np.arange(5)/4,['0','0.25','0.5','0.75','1'])
        ax.set_xlim(-.02,1.02)
        ax.set_xlabel('$x$', labelpad=0)
        key(ax,2)
        save(fig,'fem-'+name)

    fig,ax = chart()
    t = np.linspace(-.1,.6,351)
    ax.plot(t,2*t**2-t,color=BLUE,lw=2.4,label=r'$J(t\phi)=2t^2-t$')
    ax.axhline(-1/6,color=ORANGE,lw=2,ls='--',label=r'$J(u)=-1/6$')
    ax.axhline(0,color=INK,lw=.85)
    ax.plot(.25,-.125,'o',color=ORANGE,ms=8)
    ax.vlines(.25,-.125,0,color=INK,lw=.8,ls=':')
    ax.set_xticks([-.1,0,.1,.25,.4,.5,.6])
    ax.set_xlabel('$t$', labelpad=0)
    ax.set_ylim(-.19,.14)
    ax.set_yticks([-.125,0,.06,.12])
    key(ax,2)
    save(fig,'fem-energy')

    fig,ax = chart()
    for j,c in enumerate((BLUE,ORANGE)):
        ax.plot([0,.25,.75,1],[0,1-j,j,0], 'o--' if j else 'o-', color=c,lw=2.4,
                label=r'$\phi_'+str(j+1)+'$')
    ax.set_xticks([0,.25,.75,1],['0','0.25','0.75','1'])
    ax.set_xlabel('$x$',labelpad=0)
    key(ax,2)
    save(fig,'fem-hats')

    fig,ax = chart()
    ax.grid(False)
    ax.spines['left'].set_visible(False)
    ax.tick_params(axis='y',length=0,pad=8)
    sizes=[]
    for j,runs in enumerate([[(32,10)],[(16,20)],[(8,40)],[(8,29),(4,22)],
                             [(8,28),(4,9),(2,30)],[(8,28),(4,8),(2,14),(1,36)]]):
        h = np.concatenate([np.repeat(step,count) for step,count in runs])
        nodes = np.r_[0,h.cumsum()]/320
        assert nodes[-1]==1
        sizes.append('$n='+str(len(h))+'$')
        ax.hlines(-j,0,1,color=BLUE,lw=1)
        ax.vlines(nodes,-j-.22,-j+.22,color=BLUE,lw=.9)
        if j:
            ax.vlines(nodes[~np.isin(nodes,previous)],-j-.25,-j+.25,color=ORANGE,lw=1.25)
        previous = nodes
    ax.set_yticks(-np.arange(6),sizes)
    ax.set_xlim(-.01,1.01)
    ax.set_xlabel('$x$',labelpad=0)
    save(fig,'fem-adapt')

    fig,ax = chart()
    nodes=np.arange(4)/3
    U=np.array([0,47013,73248,81675])/230552
    e=1-np.cosh(1-x)/np.cosh(1)-np.interp(x,nodes,U)
    ax.plot(x,e*1000,color=BLUE,lw=2.4,label=r'$10^3(u-u^h)$')
    ax.axhline(0,color=INK,lw=.9)
    ax.plot(nodes,1000*(1-np.cosh(1-nodes)/np.cosh(1)-U),'o',ms=7,color=ORANGE,label=r'$x_i$')
    ax.set_xticks(nodes,['0',r'$1/3$',r'$2/3$','1'])
    ax.set_xlabel('$x$',labelpad=0)
    key(ax,2)
    save(fig,'fem-robin')


if __name__ == "__main__":
    staircase()
    roots()
    tangent()
    secant()
    bisect()
    basins()
    triangular_factors()
    row_swap()
    solve_cost()
    sensitivity()
    hilbert()
    projection()
    schur_minimum()
    band_pattern()
    green_column()
    norm_balls()
    circle_ellipse()
    newton_projection()
    exponential_atlas()
    spectral_figures()
    spectral_accuracy()
    interpolation_figures()
    quadrature_figures()
    minimax_figures()
    projection_figures()
    gauss_figures()
    spline_figures()
    ode_figures()
    multistep_figures()
    dahlquist_system_figures()
    stability_figures()
    contractivity()
    boundary_figures()
    shooting_figure()
    finite_element_figures()
