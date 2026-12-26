import sys;sys.path.insert(0,'/tmp')
from g import *
SC=[('g1','lembah',[5,7,3,4],3,[10,13,7,16],0,"RND=__R;curMap.setRound(__R);"),
    ('g2','bajak',[2,6,0,4],0,[17,12,21,9],0,"RND=1;curMap.setRound(1);players[0].coin=14;players[1].coin=9;players[2].coin=6;players[3].coin=11;"),
    ('g3','lava',[1,5,6,2],1,[22,17,19,24],0,"RND=1;curMap.setRound(1);")]
only=sys.argv[1:]
with sync_playwright() as p:
    b=p.chromium.launch(args=A)
    for n,m,pk,card,pos,t,ex in SC:
        if only and n not in only:continue
        pg=page(b,1600,900);pg.set_default_timeout(200000);pg.wait_for_timeout(5000)
        pg.ev("(function(){XMAS=false;count=4;picks=%s;botSlots=[false,false,false,false];selMap='%s';boardLen=32;drawStart();startGame(4);return 0})()"%(pk,m))
        pg.wait_for_function("__ev(\"phase==='pre'&&!busy\")")
        pg.ev("(function(){busy=true;turn=0;var __R=2;if(curMap.gust)while(curMap.gust(__R).dir<0)__R+=2;%s var P=%s;players.forEach(function(p,i){var k=P[i];if(curMap.id!=='bajak')while(curMap.nodes[k].type!=='n'||curMap.nodes[k].link||players.some(function(q){return q!==p&&q.node===curMap.nodes[k]})||(i===0&&curMap.id==='lava'&&curMap.hotV(curMap.nodes[k])))k++;p.node=curMap.nodes[k];p.g.position.copy(standPos(p,p.node));p.cd=0;p.hand=[CARDS[(%d+i)%%CARDS.length]]});updateHud();$('msg').innerHTML=turnMsg(players[0]);$('turnCard').style.display='none';busy=false;renderHand();zoomExtraT=%s;return 0})()"%(ex,pos,card,{'g1':1.0,'g2':1.35,'g3':1.25}[n]))
        pg.wait_for_timeout(9000);pg.screenshot(path='/tmp/gs_%s_0.png'%n)
        if n=='g3':
            pg.ev("(function(){curMap.rain(1);return 0})()")
            for i in range(1,14):pg.wait_for_timeout(60);pg.screenshot(path='/tmp/gs_g3_%d.png'%i)
        print(n,[e for e in pg.errs if 'vercel' not in e and '404 (' not in e and 'TUNNEL' not in e][:3]);pg.close()
    b.close()
