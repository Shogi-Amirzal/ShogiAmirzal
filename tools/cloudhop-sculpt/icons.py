import cv2,numpy as np
B={'lion_i':('lion',138,146,116),'dragon_a':('dragon',146,140,122),'whale_b':('whale',152,162,140),'wolf_h':('wolf',142,142,112),'bear_f':('bear',132,143,106),'elephant_c':('mammoth',138,137,134),'turtle_a':('turtle',128,140,98),'owl_b':('owl',148,138,112)}
O=[]
for h,(n,x,y,s) in B.items():
    im=cv2.imread(f'/tmp/w_{h}.png',-1);x0,y0,q=int((x-s/2)*4),int((y-s/2)*4),int(s*4);c=cv2.resize(im[y0:y0+q,x0:x0+q],(160,160),interpolation=cv2.INTER_AREA)
    cv2.imwrite(f'/home/claude/shogiamirzal/games/cloudhop/models/h3-{n}.png',c)
    g=np.full((160,160,3),(208,234,248),np.uint8);a=c[...,3:]/255.;g=(c[...,:3]*a+g*(1-a)).astype(np.uint8);m=np.zeros((160,160),np.uint8);cv2.circle(m,(80,80),80,255,-1);g[m==0]=(90,50,60);O.append(g)
cv2.imwrite('/tmp/ic.png',np.hstack(O))
