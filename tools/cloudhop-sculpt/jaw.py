import re
s=open('pose.html').read();s=s.replace("window.ok=1</script>","""window.jaw=async(u,list,S)=>{const g=(await new GLTFLoader().loadAsync(u)).scene;s.add(g);let m;g.traverse(o=>{if(o.isSkinnedMesh)m=o;if(o.isBone&&o.name.startsWith('lid'))o.scale.setScalar(.001)});m.frustumCulled=false;m.material=new THREE.MeshLambertMaterial({map:m.material.map});const j=m.skeleton.bones.find(o=>o.name==='jaw');R.setSize(S*list.length,S);R.setScissorTest(true);list.forEach((v,i)=>{j.rotation.x=v[0];const cam=new THREE.PerspectiveCamera(24,1,.05,30),a=v[1]*Math.PI/180,e=v[2]*Math.PI/180;cam.position.set(Math.sin(a)*Math.cos(e)*1.35,v[3]+Math.sin(e)*1.35,.4+Math.cos(a)*Math.cos(e)*1.35);cam.lookAt(0,v[3],.4);R.setViewport(i*S,0,S,S);R.setScissor(i*S,0,S,S);R.clear();R.render(s,cam)});s.remove(g)};window.ok=1</script>""");open('jaw.html','w').write(s)
t=open('pose.py').read();i=t.index("# pose.py");t=t[:i]+'''import cv2
S=380
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_page(viewport={'width':1600,'height':S+20});pg.on('pageerror',lambda e:print('PE',e));pg.goto(f'http://localhost:{sv.server_port}/jaw.html');pg.wait_for_function('window.ok');I=[]
    for h,y,a in(('lion_i',.70,.5),('wolf_h',.74,.44),('bear_f',.70,.46),('dragon_a',.80,.46)):
        pg.evaluate(f"jaw('out/{h}.glb',[[0,30,2,{y}],[{a},30,2,{y}],[{a},0,6,{y}],[{a},80,2,{y}]],{S})");I.append(cv2.imdecode(np.frombuffer(pg.locator('#c').screenshot(),np.uint8),1))
    cv2.imwrite(sys.argv[1],np.vstack(I));b.close()
''';open('jawt.py','w').write(t)
