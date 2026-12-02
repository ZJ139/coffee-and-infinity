#!/usr/bin/env python3
"""Independent symbolic checks for §2.3 calculations (requires SymPy)."""
import sympy as S

t=S.symbols('t', real=True)
a=S.symbols('a', positive=True)
b=S.symbols('b', real=True)
checks=0

def zero(x):
 global checks
 if isinstance(x,S.MatrixBase):
  for e in x: zero(e)
 else:
  assert S.trigsimp(S.simplify(S.expand_trig(x))) == 0, x
  checks+=1

def curvature_square(r,expected):
 v=r.diff(t);w=v.diff(t);cross=v.cross(w)
 zero(cross.dot(cross)-expected*v.dot(v)**3)

curvature_square(S.Matrix([a*S.cos(t),a*S.sin(t),b*t]),a*a/(a*a+b*b)**2)
curvature_square(S.Matrix([a*t,a*S.sqrt(2)*S.log(t),a/t]),2*t**4/(a*a*(1+t*t)**4))
curvature_square(S.Matrix([3*t-t**3,3*t*t,3*t+t**3]),1/(9*(1+t*t)**4))
r=S.Matrix([a*(t-S.sin(t)),a*(1-S.cos(t)),b*t]);v=r.diff(t)
zero(v.dot(v)-(2*a*a*(1-S.cos(t))+b*b))
zero(v.cross(v.diff(t))-S.Matrix([-a*b*S.cos(t),a*b*S.sin(t),a*a*(S.cos(t)-1)]))
r=S.Matrix([S.cos(t)**3,S.sin(t)**3,S.cos(2*t)]);v=r.diff(t)
zero(v-S.sin(t)*S.cos(t)*S.Matrix([-3*S.cos(t),3*S.sin(t),-4]))
zero(v.cross(v.diff(t))-3*S.sin(t)**2*S.cos(t)**2*S.Matrix([4*S.cos(t),-4*S.sin(t),-3]))
# Implicit example: gradients, Hessians, unit speed and the resulting frame.
T=S.Matrix([1,1,1])/S.sqrt(3);N=S.Matrix([1,1,-2])/S.sqrt(6);B=S.Matrix([-1,1,0])/S.sqrt(2)
F=S.Matrix.hstack(T,N,B);zero(F.T*F-S.eye(3));zero(F.det()-1)
# The local jet of exercise 3; curvature is evaluated only at t=0.
v=S.Matrix([1,1,1]);acc=S.Matrix([0,0,-1]);cross=v.cross(acc)
zero(cross.dot(cross)/v.dot(v)**3-S.Rational(2,27))
zero((v.dot(v)*acc-v.dot(acc)*v)/(S.sqrt(v.dot(v))*S.sqrt(cross.dot(cross)))-N)
T=S.Matrix([1,-2,2])/3;K=S.Matrix([0,-1,-1])/3;P=S.Matrix([2,2,1])
zero(T.dot(T)-1);zero(T.dot(K));zero(P.dot(K)+1)
zero(2*K[0]-K[2]+T[0]**2-T[2]**2)
zero(K.dot(K)-S.Rational(2,9));zero(T.cross(K)-S.Matrix([4,1,-1])/9)
# Exercise 5: the sum of UNIT vectors, not raw derivatives, is constant.
d=1+2*t*t;T=S.Matrix([1,2*t,2*t*t])/d;B=S.Matrix([2*t*t,-2*t,1])/d
zero(T.dot(T)-1);zero(B.dot(B)-1);zero(T.dot(B));zero(T+B-S.Matrix([1,0,1]))
# Exercise 6: the extra zero-curvature points are essential.
f=S.exp(-1/t**2);q=2*(2-3*t*t)*f/t**6
zero(f.diff(t,2)-q)
for p in [S.sqrt(S.Rational(2,3)),-S.sqrt(S.Rational(2,3))]: zero(q.subs(t,p))
# General local frame on each side, expressed with p=f' and sign q.
p=S.symbols('p',real=True);w=S.sqrt(1+p*p)
for T,N,B in [(S.Matrix([p,1,0])/w,S.Matrix([1,-p,0])/w,S.Matrix([0,0,-1])),(S.Matrix([0,1,p])/w,S.Matrix([0,-p,1])/w,S.Matrix([1,0,0]))]:
 F=S.Matrix.hstack(T,N,B);zero(F.T*F-S.eye(3));zero(F.det()-1)
# Exercise 9: plane intersection and its derivative.
h=S.symbols('h',real=True);t0=S.symbols('t0',real=True)
Q=S.Matrix([a*(S.cos(t)+(t-t0)*S.sin(t)),a*(S.sin(t)-(t-t0)*S.cos(t)),h])
zero(Q.diff(t)-S.Matrix([a*(t-t0)*S.cos(t),a*(t-t0)*S.sin(t),0]))
# Curve-center locus for y=x^2.
r=S.Matrix([t,t*t,0]);N=S.Matrix([-2*t,1,0])/S.sqrt(1+4*t*t);rho=(1+4*t*t)**S.Rational(3,2)/2
zero(r+rho*N-S.Matrix([-4*t**3,S.Rational(1,2)+3*t*t,0]))
print(f'Passed {checks} symbolic identities; extra zero-curvature points and orientation checked.')
