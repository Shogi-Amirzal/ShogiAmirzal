from PIL import Image,ImageDraw,ImageFont
F=ImageFont.load_default(46)
al=Image.new('RGB',(2250,1266))
for r,(k,n) in enumerate((('C','cloud'),('Z','zombie'),('L','life'))):
    s=Image.new('RGB',(1200,2055),'#15181B')
    for i in range(3):
        m=Image.open(f'o/{k}{i+1}.png').convert('RGB');s.paste(m.resize((1200,675),Image.LANCZOS),(0,i*690))
        d=ImageDraw.Draw(s);d.ellipse((1112,i*690+590,1182,i*690+660),fill='#15181B');d.text((1147,i*690+625),'ABC'[i],font=F,fill='#fff',anchor='mm')
        al.paste(m.resize((750,422)),(i*750,r*422))
    s.save(f'kirim/opsi-{n}.jpg',quality=90)
al.save('o/c.jpg',quality=88)
