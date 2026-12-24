import subprocess
from PIL import Image,ImageDraw,ImageFont
R=[('LION',[('lion_d','A · King'),('lion_e','B · Roar'),('lion_f','C · Royal'),('lion_a','Lama')],[28,6,3.3,.56]),('SAMPING',[('lion_d','A'),('lion_e','B'),('lion_f','C'),('lion_a','Lama')],[100,8,3.5,.56]),('SUDAH DIUBAH',[('elephant_c','Mammoth'),('bear_f','Warlord'),('wolf_h','Snow Wolf')],[30,6,3.7,.56])]
s=open('shot.py').read();S=400;im=Image.new('RGB',(4*S,3*(S+44)),'#3a1f4d');d=ImageDraw.Draw(im);f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',22)
for i,(n,o,v) in enumerate(R):
    t=s.replace("S=480 if len(hs)>1 else 640","S=400").replace("V='[[30,14],[0,5],[90,5],[205,16]]' if not near else",f"V='[{v}]' if 1 else");open('_s.py','w').write(t);subprocess.run(['python3','_s.py','/tmp/_o.png']+[k for k,_ in o]+(['bear'] if len(o)<2 else []),stdout=-3);m=Image.open('/tmp/_o.png').convert('RGB')
    for j,(k,l) in enumerate(o):im.paste(m.crop((0,j*S,S,j*S+S)),(j*S,i*(S+44)+44));d.text((j*S+14,i*(S+44)+9),l,font=f,fill='#ffe08a' if j==0 else '#fff')
im.save('/tmp/opsi-singa.png')
