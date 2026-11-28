from fontTools.ttLib import TTFont
from fontTools import subset
from pathlib import Path
root=Path(__file__).resolve().parent/'assets'
for source,target,index in [('msyh.ttc','chinese-regular',0),('msyhbd.ttc','chinese-bold',0),('georgia.ttf','serif',None),('consola.ttf','mono',None)]:
    font=TTFont('C:/Windows/Fonts/'+source,fontNumber=index if index is not None else -1)
    text=(root.parent/'story.json').read_text(encoding='utf-8')+(root.parent/'build.mjs').read_text(encoding='utf-8')+''.join(chr(i) for i in range(32,127))
    sub=subset.Subsetter()
    sub.populate(text=text)
    sub.subset(font)
    font.flavor='woff2'
    font.save(root/(target+'.woff2'))
    print(target,flush=True)
