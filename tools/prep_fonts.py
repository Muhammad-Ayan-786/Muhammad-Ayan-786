# One-off: instance + subset fonts so the build script needs no dependencies.
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset
import io, os
NM='node_modules/'
TEXT=''.join(chr(c) for c in range(0x20,0x7f))+'©·—–•’‘“”✓'
def make(src, out, axes=None):
    f=TTFont(src)
    if axes: f=instancer.instantiateVariableFont(f, axes, updateFontNames=False)
    opts=subset.Options(); opts.flavor='woff2'; opts.layout_features=['kern','liga','calt']; opts.name_IDs=['*']
    s=subset.Subsetter(opts); s.populate(text=TEXT); s.subset(f)
    f.flavor='woff2'; f.save(out); print(out, os.path.getsize(out))
B=NM+'@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-standard-normal.woff2'
make(B,'assets/fonts/display.woff2',{'opsz':96,'wght':800,'wdth':75})
make(B,'assets/fonts/title.woff2',{'opsz':36,'wght':700,'wdth':85})
J=NM+'@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2'
make(J,'assets/fonts/mono.woff2',{'wght':400})
make(J,'assets/fonts/mono-bold.woff2',{'wght':700})
make(NM+'@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2','assets/fonts/serif-italic.woff2')
make(NM+'@fontsource/manrope/files/manrope-latin-500-normal.woff2','assets/fonts/body.woff2')
make(NM+'@fontsource/manrope/files/manrope-latin-700-normal.woff2','assets/fonts/body-bold.woff2')

# advance widths (per 1 unit font-size) for layout
import json
m={}
for name in ['display','title','mono','mono-bold','serif-italic','body','body-bold']:
    f=TTFont(f'assets/fonts/{name}.woff2'); upm=f['head'].unitsPerEm; cmap=f.getBestCmap(); hm=f['hmtx']
    m[name]={chr(c):round(hm[g][0]/upm,4) for c,g in cmap.items() if chr(c) in TEXT}
json.dump(m,open('scripts/metrics.json','w'))
print('metrics ok')
