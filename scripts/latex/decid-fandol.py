#!/usr/bin/env python3
# Convert a CID-keyed Fandol OTF (Adobe-GB1 ROS) to a name-keyed OTF.
# xdvipdfmx embeds the CID-keyed originals without ToUnicode and with an
# Adobe-GB1 CIDSystemInfo; PDF.js, Poppler without the GB1 language pack
# and other renderers then draw Chinese as blank even though the glyphs
# are embedded. The name-keyed conversion embeds as Identity-H with
# ToUnicode, so Chinese renders and extracts everywhere.
# Usage: decid-fandol.py INPUT.otf OUTPUT.otf  (needs fontTools)
from fontTools.ttLib import TTFont
import sys, copy
src,dst=sys.argv[1],sys.argv[2]
f=TTFont(src)
cff=f['CFF '].cff; top=cff.topDictIndex[0]
cmap=f.getBestCmap()
# choose representative codepoint per glyph
rep={}
for cp,g in sorted(cmap.items()):
    if cp<0x20: continue
    if g not in rep: rep[g]=cp
order=f.getGlyphOrder()
rename={}
for i,g in enumerate(order):
    if g=='.notdef': rename[g]=g
    elif g in rep: rename[g]='uni%04X'%rep[g] if rep[g]<=0xFFFF else 'u%X'%rep[g]
    else: rename[g]='glyph%05d'%i
# dedupe
seen={}
for g in order:
    n=rename[g]
    if n in seen: n=n+'.alt%d'%order.index(g); rename[g]=n
    seen[n]=g
neworder=[rename[g] for g in order]
hmetrics=[f['hmtx'].metrics[g] for g in order]
f.setGlyphOrder(neworder)
# CFF
fd_private=top.FDArray[0].Private
cs=top.CharStrings
cs.charStrings={rename[g]:i for i,g in enumerate(order)}
# CharStringsIndex? fontTools uses charStrings dict + charStringsIndex built on compile from charset order
top.charset=neworder
for k in ['ROS','FDArray','FDSelect','CIDCount']:
    if hasattr(top,k): delattr(top,k)
    top.rawDict.pop(k,None)
top.Private=fd_private
# hmtx
f['hmtx'].metrics=dict(zip(neworder,hmetrics))
# cmap subtables
tabs=[]
for sub in f['cmap'].tables:
    if getattr(sub,'format',None) not in (4,12): continue
    sub.cmap={cp:rename[g] for cp,g in sub.cmap.items() if g in rename and cp>=0x20}
    if sub.cmap: tabs.append(sub)
f['cmap'].tables=tabs
# post
f['post'].formatType=2.0
f['post'].glyphOrder=neworder
f['post'].extraNames=[]
f['post'].mapping={}
f.save(dst)
print('saved',dst)
