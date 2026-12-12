def lum(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    c=[x/12.92 if x<=0.03928 else ((x+0.055)/1.055)**2.4 for x in c]
    return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2]
def r(a,b):
    la,lb=sorted([lum(a),lum(b)],reverse=True); return (la+0.05)/(lb+0.05)
P={'Amarelo no preto':[('texto','#FFE14D','#000000'),('suave','#FFFFFF','#141414'),('botão','#000000','#FFE14D'),('erro','#FF8A80','#000000'),('texto no cartão','#FFE14D','#141414')],
'Preto no branco':[('texto','#000000','#FFFFFF'),('suave','#333333','#F2F2F2'),('botão','#FFFFFF','#000000'),('erro','#B00020','#FFFFFF')],
'Branco no azul-escuro':[('texto','#FFFFFF','#0A1F44'),('suave','#DCE6F5','#13305F'),('botão','#0A1F44','#FFFFFF'),('erro','#FFB4AB','#0A1F44'),('selo','#000000','#FFE14D')]}
for k,v in P.items():
    for n,a,b in v: print(f"{k}|{n}|{a} sobre {b}|{r(a,b):.1f}:1")
