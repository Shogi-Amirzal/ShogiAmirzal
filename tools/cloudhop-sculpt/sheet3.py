import subprocess
from PIL import Image,ImageDraw,ImageFont
R=[('WOLF',[('wolf_d','D · Alpha'),('wolf_e','E · Snow'),('wolf_f','F · Night'),('wolf_c','C · Ranger (tetap)')],[28,6,3.0,.52]),('ELEPHANT',[('elephant_a','A · Classic'),('elephant_b','B · Royal'),('elephant_c','C · Mammoth')],[32,6,3.7,.58]),('WHALE',[('whale_a','A · Elder'),('whale_b','B · Captain'),('whale_c','C · Sage')],[30,8,3.1,.36]),('TURTLE',[('turtle_a','A · Classic'),('turtle_b','B · Forest'),('turtle_c','C · Spike')],[28,7,2.7,.42]),('DRAGON',[('dragon_a','A · King'),('dragon_b','B · Frost'),('dragon_c','C · Shadow')],[22,5,3.7,.58])]
s=open('shot.py').read();S=400;im=Image.new('RGB',(4*S,5*(S+44)),'#3a1f4d');d=ImageDraw.Draw(im);f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',22)
for i,(n,o,v) in enumerate(R):
    t=s.replace("S=480 if len(hs)>1 else 640","S=400").replace("V='[[30,14],[0,5],[90,5],[205,16]]' if not near else",f"V='[{v}]' if 1 else");open('_s.py','w').write(t);subprocess.run(['python3','_s.py','/tmp/_o.png']+[k for k,_ in o],stdout=-3);m=Image.open('/tmp/_o.png').convert('RGB')
    for j,(k,l) in enumerate(o):im.paste(m.crop((0,j*S,S,j*S+S)),(j*S,i*(S+44)+44));d.text((j*S+14,i*(S+44)+9),(n+'  ' if j==0 else '')+l,font=f,fill='#ffe08a' if j==0 else '#fff')
im.save('/tmp/opsi-hero-2.png')
