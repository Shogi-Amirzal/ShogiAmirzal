# versi ringan untuk game: TRI=.55 JQ=84 OUT=lite python3 lite.py hero...
import sys,options,options2,bears,lions2
from sculpt import build
for k in sys.argv[1:]:
    for m in(lions2,bears,options2,options):
        if hasattr(m,k):build(getattr(m,k)());break
