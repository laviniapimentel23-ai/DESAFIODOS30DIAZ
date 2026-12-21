/* ===== Astros: mapa astral + horóscopo do dia =====
   Posições calculadas com a Astronomy Engine (Don Cross, MIT), astronomy.min.js.
   Casas: sistema de signos inteiros a partir do ascendente.
   Cidade de nascimento: busca na Open-Meteo (geocoding), que devolve lat/lon e fuso. */
(function(){
const A=window.Astronomy,RAD=Math.PI/180,DEG=180/Math.PI,N360=x=>((x%360)+360)%360;
const SG=[
 ['aries','Áries','♈','fogo','cardinal'],['touro','Touro','♉','terra','fixo'],['gemeos','Gêmeos','♊','ar','mutável'],
 ['cancer','Câncer','♋','água','cardinal'],['leao','Leão','♌','fogo','fixo'],['virgem','Virgem','♍','terra','mutável'],
 ['libra','Libra','♎','ar','cardinal'],['escorpiao','Escorpião','♏','água','fixo'],['sagitario','Sagitário','♐','fogo','mutável'],
 ['capricornio','Capricórnio','♑','terra','cardinal'],['aquario','Aquário','♒','ar','fixo'],['peixes','Peixes','♓','água','mutável']];
const ELC={fogo:'#ff9a6b',terra:'#9fc46a',ar:'#8fc7f0',água:'#a99bf2'};
const TRAIT=['coragem, iniciativa e pressa de começar','calma, constância e gosto pelo conforto','curiosidade, conversa e jogo de cintura','cuidado, memória afetiva e sensibilidade','brilho, generosidade e vontade de ser vista','atenção aos detalhes, capricho e senso crítico','charme, diplomacia e busca de equilíbrio','intensidade, profundidade e lealdade','otimismo, liberdade e vontade de aprender','ambição, responsabilidade e paciência','originalidade, amizades e cabeça no futuro','empatia, imaginação e intuição'];
const NEED=['movimento e liberdade para reagir na hora','segurança, rotina e conforto físico','conversar e trocar ideias para entender o que sente','acolhimento e gente querida por perto','carinho demonstrado e reconhecimento','ordem e a sensação de ser útil','harmonia e boa companhia','confiança total e verdade','espaço, bom humor e horizonte','controle da situação e objetivos claros','espaço próprio e liberdade de ser diferente','silêncio, arte e momentos de sonhar'];
const LOOK=['direta e cheia de energia','tranquila e elegante','comunicativa e esperta','doce e protetora','marcante e confiante','discreta e caprichosa','simpática e harmoniosa','misteriosa e magnética','alegre e espontânea','séria e confiável','diferente e amigável','sensível e sonhadora'];
const PL=[
 ['Sun','Sol','☉','sua essência e o que te faz brilhar'],['Moon','Lua','☽','suas emoções e o que você precisa para se sentir bem'],
 ['Mercury','Mercúrio','☿','como você pensa e se comunica'],['Venus','Vênus','♀','como você ama e o que acha bonito'],
 ['Mars','Marte','♂','como você age e corre atrás do que quer'],['Jupiter','Júpiter','♃','onde a sorte e o crescimento aparecem'],
 ['Saturn','Saturno','♄','onde a vida pede disciplina e paciência'],['Uranus','Urano','♅','onde você quer liberdade e mudança'],
 ['Neptune','Netuno','♆','onde mora sua sensibilidade e seus sonhos'],['Pluto','Plutão','♇','onde você vive transformações profundas']];
const HS=['você mesma, seu corpo e sua imagem','dinheiro, autoestima e conforto','conversas, estudos e trajetos curtos','casa, família e raízes','romance, diversão e criatividade','rotina, saúde e trabalho do dia a dia','relacionamentos e parcerias','intimidade, mudanças e recursos divididos','viagens, faculdade e fé','carreira e reputação','amizades, grupos e planos','descanso, intuição e bastidores'];
const MOONH=[
 'A Lua passa pela sua casa 1: o foco está em você. Bom dia para se cuidar, se arrumar e tomar a dianteira, mas o humor pode oscilar mais rápido.',
 'A Lua passa pela sua casa 2: dia de olhar para o bolso e para o que te dá segurança. Fome emocional pode aparecer; prefira comida de verdade e sem pressa.',
 'A Lua passa pela sua casa 3: a cabeça fica agitada e as conversas rendem. Bom para mandar aquela mensagem, estudar e resolver pendências rápidas.',
 'A Lua passa pela sua casa 4: pede casa, colo e gente de confiança. Ótimo dia para cozinhar em casa e desacelerar.',
 'A Lua passa pela sua casa 5: clima de diversão, paquera e criatividade. Vale fazer algo só porque é gostoso, sem culpa.',
 'A Lua passa pela sua casa 6: dia perfeito para caprichar na rotina: água, comida limpa, treino e organização. Seu corpo responde bem ao cuidado.',
 'A Lua passa pela sua casa 7: as relações ficam em destaque. Escute mais, combine as coisas juntas e evite levar tudo para o pessoal.',
 'A Lua passa pela sua casa 8: emoções intensas e vontade de ir fundo. Bom para conversas sinceras e para largar o que já não serve.',
 'A Lua passa pela sua casa 9: vontade de sair da rotina, aprender e mudar de ares. Um passeio ou um assunto novo faz bem.',
 'A Lua passa pela sua casa 10: você fica mais visível no trabalho e nos estudos. Mostre o que sabe, mas cuidado com a cobrança excessiva.',
 'A Lua passa pela sua casa 11: dia de amigas, grupo e planos para o futuro. Ótimo para puxar a galera do desafio junto.',
 'A Lua passa pela sua casa 12: a energia cai um pouco e pede recolhimento. Durma bem, beba água e não se cobre tanto.'];
const TP={Sun:['O Sol','dá destaque e energia para','pode cobrar mais esforço em','coloca holofote em'],
 Moon:['A Lua','deixa o coração leve em relação a','pode mexer com seu humor quando o assunto é','deixa à flor da pele'],
 Mercury:['Mercúrio','facilita conversas e ideias sobre','pede cuidado com mal-entendidos envolvendo','deixa a cabeça a mil sobre'],
 Venus:['Vênus','traz charme e afeto para','pode trazer carência ou gasto por impulso ligado a','traz clima de carinho para'],
 Mars:['Marte','dá coragem e disposição para','pode deixar você impaciente com','dá muita energia (e pavio curto) para'],
 Jupiter:['Júpiter','abre portas e traz sorte para','pede para não exagerar em','expande'],
 Saturn:['Saturno','dá foco e maturidade para','pode pesar e atrasar','traz responsabilidade extra para']};
const NP={Sun:['seu Sol','sua identidade e seus objetivos'],Moon:['sua Lua','seus sentimentos e sua casa'],asc:['seu ascendente','seu jeito e sua imagem'],Venus:['sua Vênus','seus amores e prazeres'],Mercury:['seu Mercúrio','seus estudos e conversas'],Mars:['seu Marte','suas metas e sua garra']};
const ASP=[[0,'conjunção',0],[60,'sextil',1],[90,'quadratura',-1],[120,'trígono',1],[180,'oposição',-1]];
const ORB={Moon:5,Sun:3,Mercury:2.5,Venus:2.5,Mars:2.5,Jupiter:2,Saturn:2};
const sgn=l=>Math.floor(N360(l)/30),dms=l=>{const d=N360(l)%30;return Math.floor(d)+'°'+String(Math.floor((d%1)*60)).padStart(2,'0')+'′'};

function tzOff(date,tz){const p=new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'}).formatToParts(date),o={};p.forEach(x=>o[x.type]=x.value);return Date.UTC(+o.year,+o.month-1,+o.day,(+o.hour)%24,+o.minute,+o.second)-date.getTime()}
function utcOf(d,t,tz){const[Y,M,D]=d.split('-').map(Number),[h,m]=(t||'12:00').split(':').map(Number),L=Date.UTC(Y,M-1,D,h,m);let g=L;for(let i=0;i<3;i++)g=L-tzOff(new Date(g),tz||'America/Sao_Paulo');return new Date(g)}
function lonOf(b,date){if(b==='Sun')return A.SunPosition(date).elon;if(b==='Moon')return A.EclipticGeoMoon(date).lon;const t=A.MakeTime(date),v=A.GeoVector(A.Body[b],t,true);return N360(A.SphereFromVector(A.RotateVector(A.Rotation_EQJ_ECT(t),v)).lon)}
function angles(date,lat,lon){const t=A.MakeTime(date),ramc=N360(A.SiderealTime(t)*15+lon)*RAD,e=A.e_tilt(t).tobl*RAD,f=lat*RAD;
 return{asc:N360(Math.atan2(Math.cos(ramc),-(Math.sin(ramc)*Math.cos(e)+Math.tan(f)*Math.sin(e)))*DEG),mc:N360(Math.atan2(Math.sin(ramc),Math.cos(ramc)*Math.cos(e))*DEG)}}
function chartOf(a){const nt=!!a.nt,date=utcOf(a.d,nt?'12:00':a.t,a.tz),p={};
 PL.forEach(([b])=>{const l=lonOf(b,date),l2=lonOf(b,new Date(date.getTime()+864e5));p[b]={lon:l,s:sgn(l),rx:b!=='Sun'&&b!=='Moon'&&N360(l2-l)>180}});
 const an=nt?null:angles(date,a.lat,a.lon),ref=an?sgn(an.asc):p.Sun.s;
 Object.values(p).forEach(x=>x.h=(x.s-ref+12)%12+1);
 const el={fogo:0,terra:0,ar:0,água:0};['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn'].forEach(b=>el[SG[p[b].s][3]]+=b==='Sun'||b==='Moon'?2:1);if(an)el[SG[sgn(an.asc)][3]]+=2;
 return{p,an,ref,nt,el,date}}
window.astroChart=chartOf;

/* horóscopo do dia, calculado a partir dos trânsitos sobre o mapa */
function dailyOf(c,now){now=now||new Date();const tr={};Object.keys(TP).forEach(b=>tr[b]=lonOf(b,now));
 const pts=Object.assign({},...Object.keys(NP).filter(k=>k!=='asc'||c.an).map(k=>({[k]:k==='asc'?c.an.asc:c.p[k].lon}))),hits=[];
 Object.keys(TP).forEach(t=>Object.keys(pts).forEach(n=>{const d=Math.abs(((tr[t]-pts[n]+540)%360)-180),sep=180-d;
  ASP.forEach(([ang,nm,q])=>{const o=Math.abs(sep-ang);if(o<=ORB[t]){const w=({Moon:1,Sun:2,Mercury:2,Venus:2,Mars:2.5,Jupiter:3,Saturn:3}[t])+(n==='Sun'||n==='asc'?1:n==='Moon'?.8:0)+(ORB[t]-o)/ORB[t];hits.push({t,n,nm,q,o,w})}})}));
 hits.sort((a,b)=>b.w-a.w);
 const mh=(sgn(tr.Moon)-c.ref+12)%12+1,ph=A.MoonPhase(now),sc={amor:3,trab:3,ener:3};
 hits.forEach(h=>{const v=h.q===0?(h.t==='Saturn'?-1:h.t==='Mars'?0:1):h.q,k=h.t==='Venus'||(h.t==='Moon'&&(h.n==='Venus'||h.n==='Moon'))?'amor':h.t==='Mercury'||h.t==='Saturn'||(h.t==='Sun'&&h.n==='Sun')?'trab':h.t==='Mars'||h.t==='Sun'||h.t==='Jupiter'?'ener':'amor';sc[k]+=v});
 if([5,7].includes(mh))sc.amor++;if([6,10].includes(mh))sc.trab++;if(mh===1||mh===5)sc.ener++;if(mh===12)sc.ener--;
 Object.keys(sc).forEach(k=>sc[k]=Math.max(1,Math.min(5,sc[k])));
 const rx=['Mercury','Venus','Mars'].filter(b=>N360(lonOf(b,new Date(now.getTime()+864e5))-lonOf(b,now))>180);
 return{tr,hits:hits.slice(0,4),mh,ph,sc,rx}}

const MDAY=[
 ['Dia de você em primeiro lugar','se cuidar, se arrumar e tomar a dianteira','mudanças de humor do nada','Coloque uma prioridade sua no topo da lista hoje, antes da dos outros.'],
 ['Dia de segurança e conforto','organizar as contas e o que te dá estabilidade','comer por ansiedade ou comprar por carência','Antes de beliscar ou comprar, pergunte: é fome ou é carência?'],
 ['Dia de conversa e movimento','resolver pendências, estudar e mandar mensagens','falar demais e se dispersar','Responda hoje aquela mensagem que você está enrolando.'],
 ['Dia de casa e colo','cozinhar em casa e ficar perto de quem você ama','se fechar e ficar remoendo','Faça uma comida caseira e gostosa: corpo e cabeça agradecem.'],
 ['Dia de prazer e criatividade','paquera, arte, música e diversão','exagerar no doce “porque eu mereço”','Faça uma coisa hoje só porque é gostosa, sem culpa (e sem descontar na comida).'],
 ['Dia de rotina caprichada','treinar, beber água e organizar a semana','perfeccionismo e cobrança com o corpo','Bata a meta de água e monte o prato com calma hoje.'],
 ['Dia das relações','conversar a dois, combinar e ouvir','levar tudo para o lado pessoal','Escute primeiro, responda depois.'],
 ['Dia intenso','conversas sinceras e largar o que não serve','ciúme, controle e desconfiança','Solte uma coisa que já não te faz bem, nem que seja um hábito pequeno.'],
 ['Dia de ampliar horizontes','aprender algo novo, passear e planejar','prometer mais do que dá para cumprir','Mude um pouco a rotina hoje, nem que seja o caminho de sempre.'],
 ['Dia de mostrar serviço','trabalho, faculdade e prazos','se cobrar demais e esquecer de comer direito','Escolha uma tarefa importante e termine antes de começar outra.'],
 ['Dia das amigas','grupo, planos e puxar o desafio junto','se comparar com as outras','Mande um incentivo para alguém do grupo hoje.'],
 ['Dia de recolhimento','descansar, dormir cedo e se cuidar','se cobrar demais e pegar pesado','Desacelere: hoje rende mais fazer menos e melhor.']];
const PADV={Sun:['aparecer, liderar e mostrar o que você sabe','orgulho ferido e disputa de ego','Mostre seu brilho sem pedir licença.','Não precisa provar nada para ninguém hoje.'],
 Moon:['seguir a intuição','reagir no calor da emoção','Confie no que você sente.','Espere a emoção baixar antes de decidir.'],
 Mercury:['conversas, estudos e resolver burocracia','mal-entendidos e mensagens no impulso','Fale o que pensa com clareza.','Releia antes de mandar qualquer mensagem.'],
 Venus:['encontros, se arrumar e se dar um mimo','gastos por impulso e carência','Cuide de você com carinho hoje.','Carinho, sim; compra ou comida por carência, não.'],
 Mars:['treinar pesado e tirar coisas do papel','brigas, pressa e pavio curto','Use essa energia no treino.','Respire fundo antes de responder: a pressa atrapalha.'],
 Jupiter:['pedir o que você quer e apostar em si','exageros, inclusive no prato','Peça, tente, se inscreva: a sorte ajuda.','Cuidado com o “só mais um pouquinho”.'],
 Saturn:['organizar, planejar e cumprir combinados','cansaço e sensação de peso','Faça o básico bem feito: é o que conta hoje.','Uma coisa de cada vez, e tudo bem ir devagar.']};
const SCT={amor:['Dia de dar espaço e não cobrar ninguém.','O clima pode ficar sensível; vá com calma.','Normal: um carinho simples já faz diferença.','Bom clima para afeto e conversas a dois.','Clima ótimo para carinho, paquera e encontros.'],
 trab:['Rende pouco: faça só o essencial.','Pode travar; divida as tarefas em partes pequenas.','Ritmo normal, sem grandes surpresas.','Boa concentração: adiante o que puder.','Ótimo para produzir, estudar e resolver.'],
 ener:['Bateria baixa: descanse e não force o treino.','Energia oscilando; prefira treino leve.','Energia na média; mantenha a rotina.','Boa disposição para treinar e se mexer.','Energia lá em cima: aproveite para treinar forte.']};
function advOf(dy){const md=MDAY[dy.mh-1],bom=[md[1]],cui=[md[2]];let con=null;
 dy.hits.forEach(h=>{const P=PADV[h.t];if(!P)return;const good=h.q>0||(h.q===0&&!['Saturn','Mars'].includes(h.t));if(good){if(!bom.includes(P[0]))bom.push(P[0]);if(!con)con=P[2]}else{if(!cui.includes(P[1]))cui.push(P[1]);if(!con)con=P[3]}});
 if(dy.rx.includes('Mercury'))cui.push('assinar ou combinar coisas sem conferir (Mercúrio retrógrado)');
 return{t:md[0],con:con&&dy.hits[0]&&dy.hits[0].t!=='Moon'?con+' '+md[3]:md[3],bom:bom.slice(0,3),cui:cui.slice(0,2)}}

/* horóscopo do signo: método dos jornais, com as casas contadas a partir do signo (Sol ou ascendente) */
const SH_OPEN=['A Lua passa pelo seu signo e deixa tudo à flor da pele: você sente e reage mais rápido.','A Lua no seu setor de recursos chama atenção para dinheiro e para o que te dá segurança.','Com a Lua no setor da comunicação, o dia fica movimentado: mensagens, conversas e pequenas saídas.','A Lua no setor da família pede casa, comida feita com carinho e gente de confiança por perto.','A Lua no setor do prazer deixa o dia mais leve, criativo e com clima de paquera.','A Lua no setor da rotina favorece organizar a vida prática e cuidar do corpo.','A Lua no setor das parcerias coloca o outro em evidência: o dia gira em torno das relações.','A Lua no setor das transformações traz emoções intensas e vontade de ir fundo nas conversas.','A Lua no setor dos horizontes dá vontade de sair da rotina, estudar e fazer planos.','A Lua no setor da carreira deixa você mais visível: o que fizer hoje tende a ser notado.','A Lua no setor das amizades favorece grupos, planos coletivos e trocas com as amigas.','A Lua no setor dos bastidores pede pausa, silêncio e um pouco de recolhimento.'];
const SH_PH=p=>p<22.5||p>=337.5?'É fase de Lua nova: bom momento para começar algo pequeno e simples.':p<157.5?'A Lua está crescente: o que você começou ganha corpo, então insista.':p<202.5?'É fase de Lua cheia: emoções e resultados ficam evidentes; bom para celebrar e ajustar a rota.':'A Lua está minguante: hora de encerrar ciclos, limpar e descansar.';
const SH_AMOR=['Com Vênus no seu signo, seu charme está em alta: ótimo para se cuidar e ser vista.','Vênus no setor dos recursos traz prazer nas coisas simples, mas pede atenção a gastos para agradar alguém.','Vênus no setor da comunicação deixa as conversas mais doces: uma mensagem carinhosa rende.','Vênus no setor da família favorece programas em casa e reaproximações.','Vênus no setor do romance é um dos melhores trânsitos para paquera, encontros e diversão a dois.','Vênus no setor da rotina mostra que o amor está nos pequenos cuidados do dia a dia.','Vênus no setor das parcerias favorece o relacionamento: bom para acordos e para estar junto.','Vênus no setor da intimidade intensifica a atração e pede sinceridade nos sentimentos.','Vênus no setor dos horizontes desperta interesse por gente diferente, de longe ou de outra turma.','Vênus no setor da carreira traz simpatia no trabalho; um clima leve com colegas ajuda muito.','Vênus no setor das amizades faz das amigas uma fonte de afeto, e pode rolar interesse em alguém da turma.','Vênus no setor dos bastidores deixa o coração mais reservado; uma saudade ou um amor discreto pode aparecer.'];
const SH_TRAB=['O Sol ilumina o seu signo: é a sua temporada, hora de tomar iniciativa e mostrar quem você é.','O Sol no setor financeiro coloca foco em ganhar, organizar o dinheiro e valorizar seu trabalho.','O Sol no setor da comunicação favorece estudos, apresentações e resolver papelada.','O Sol no setor da família puxa a atenção para casa; no trabalho, vale mais organizar do que se expor.','O Sol no setor da criatividade valoriza projetos autorais e ideias originais.','O Sol no setor da rotina é perfeito para produtividade, hábitos novos e cuidar da saúde.','O Sol no setor das parcerias favorece trabalhos em dupla, negociações e acordos.','O Sol no setor das transformações pede revisar contas e cortar o que não rende.','O Sol no setor dos estudos favorece faculdade, cursos, provas e planos de longo prazo.','O Sol no setor da carreira dá destaque profissional: bom momento para mostrar resultados.','O Sol no setor dos grupos favorece projetos em equipe e contatos que abrem portas.','O Sol no setor dos bastidores pede planejar em silêncio e fechar pendências antes de começar algo novo.'];
const SH_BEM=['Marte no seu signo dá energia e coragem; use no treino para não virar irritação.','Marte no setor dos recursos dá garra para correr atrás do que quer; cuidado com compras por impulso.','Marte no setor da comunicação acelera a cabeça; uma caminhada ajuda a baixar a ansiedade.','Marte no setor da família pode trazer tensão em casa; gaste a energia com movimento, não com discussão.','Marte no setor do prazer pede atividades divertidas: dança, esporte, algo que te faça suar sorrindo.','Marte no setor da saúde é ótimo para treinar com disciplina; só respeite o descanso.','Marte no setor das parcerias pode esquentar discussões; treinar com alguém é um bom jeito de usar essa energia.','Marte no setor das transformações dá força para largar hábitos difíceis.','Marte no setor dos horizontes pede atividade ao ar livre e variar o treino.','Marte no setor da carreira puxa sua energia para o trabalho; não esqueça das pausas e da água.','Marte no setor das amizades favorece treinar em grupo e se motivar com as amigas.','Marte no setor dos bastidores deixa a energia mais baixa; prefira treinos leves e sono em dia.'];
function sepOf(a,b){return 180-Math.abs(((a-b+540)%360)-180)}
function aspQ(a,b,orb){const x=sepOf(a,b);for(const[ang,,q]of ASP)if(Math.abs(x-ang)<=orb)return{ang,q};return null}
function signHz(si,now){now=now||new Date();const L={};['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn'].forEach(b=>L[b]=lonOf(b,now));
 const H=b=>(sgn(L[b])-si+12)%12,ph=A.MoonPhase(now),rxM=N360(lonOf('Mercury',new Date(now.getTime()+864e5))-L.Mercury)>180;
 let amor=SH_AMOR[H('Venus')];const vm=aspQ(L.Venus,L.Mars,3),vs=aspQ(L.Venus,L.Saturn,3),lv=aspQ(L.Moon,L.Venus,5);
 if(vs&&vs.q<=0)amor+=' Saturno esfria um pouco o clima: paciência, sem cobrar demais.';else if(vm&&vm.q<0)amor+=' Vênus e Marte em tensão podem trazer atrito por bobagem; respire antes de responder.';else if(lv&&lv.q>=0)amor+=' Hoje a Lua conversa bem com Vênus, o que deixa o dia ainda mais afetuoso.';
 let trab=SH_TRAB[H('Sun')];trab+=rxM?' Mercúrio está retrógrado: revise mensagens, prazos e combinados antes de confirmar.':[2,5,9].includes(H('Mercury'))?' Mercúrio favorece a concentração e a organização das tarefas.':'';
 const ms=aspQ(L.Moon,L.Saturn,5);if(ms&&ms.q<0)trab+=' A Lua tensa com Saturno pode trazer cobranças; faça uma coisa de cada vez.';
 let bem=SH_BEM[H('Mars')];const mj=aspQ(L.Moon,L.Jupiter,5);if(mj&&mj.q>=0)bem+=' A Lua em harmonia com Júpiter traz otimismo, só cuidado com exageros no prato.';
 return{open:SH_OPEN[H('Moon')]+' '+SH_PH(ph),amor,trab,bem,moon:SG[sgn(L.Moon)][1]}}
function hitTxt(h){const T=TP[h.t],N=NP[h.n],v=h.q===0?T[3]:h.q>0?T[1]:T[2];return `${T[0]} em ${h.nm} com ${N[0]}: ${v} ${N[1]}.`}

/* ---------- interface ---------- */
let S={edit:false,q:'',res:[],busy:false,err:'',pick:null,info:null};
const st=document.createElement('style');st.textContent=`
.ash{border-radius:28px;padding:20px 18px;background:radial-gradient(120% 90% at 80% 0%,#4b3b8f 0%,#1d1a3a 55%,#11121a 100%);color:#efeaff;position:relative;overflow:hidden;margin-bottom:14px}
.ash h1{font:italic 400 34px/1.05 'Instrument Serif',serif;margin:0 0 4px;color:#fff}.ash p{margin:0;color:#c9c2ee;font-size:13.5px}
.ash i.sx{position:absolute;width:2px;height:2px;border-radius:50%;background:#fff;opacity:.7;animation:astw 3s infinite ease-in-out}
@keyframes astw{50%{opacity:.15}}
.ab3{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:16px}.ab3 div{background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.14);border-radius:18px;padding:10px 6px;text-align:center}
.ab3 small{display:block;font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;color:#b9b0ea;font-weight:800}.ab3 b{display:block;font-size:26px;line-height:1.2;color:#fff}.ab3 span{display:block;font-weight:800;font-size:14px;color:#fff}
.awh{display:block;margin:6px auto 0;max-width:330px;width:100%}
.ahz{display:grid;gap:10px}.ahz .ait{display:flex;gap:10px;align-items:flex-start;background:#f6f4ff;border-radius:16px;padding:10px 12px}.ahz .ait span{font-size:20px;line-height:1.2;flex:none;width:26px;text-align:center}.ahz .ait p{margin:0;font-size:14px;line-height:1.4;color:#2b2945}
.adt{font:italic 400 30px/1.1 'Instrument Serif',serif;color:#1d1a3a;margin:6px 0 12px}
.acon{background:linear-gradient(135deg,#efe9ff,#ffe9f3);border-radius:18px;padding:12px 14px}.acon small,.abc small{display:block;font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#6b55e0}.acon p{margin:4px 0 0;font-size:16px;font-weight:700;line-height:1.35;color:#1d1a3a}
.abc{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}.abc>div{background:#f6f4ff;border-radius:16px;padding:10px 12px}.abc ul{margin:6px 0 0;padding-left:16px;font-size:13px;line-height:1.35;color:#2b2945}.abc li{margin:3px 0}.abc>div:last-child small{color:#c0632b}
.arows{display:grid;gap:6px;margin-top:8px}.arow{background:#f6f4ff;border-radius:16px;padding:9px 12px}.arow b{font-size:13.5px}.arow i{font-style:normal;letter-spacing:2px;font-size:12px;color:#6b55e0}.arow p{margin:2px 0 0;font-size:13px;color:#4b4866;line-height:1.35}
.awhy{margin-top:10px}.awhy summary{cursor:pointer;font-weight:800;font-size:13.5px;color:#6b55e0;padding:6px 2px;list-style:none}.awhy summary::before{content:'▸ '}.awhy[open] summary::before{content:'▾ '}.awhy .ahz{margin-top:6px}
.aspv{position:fixed;inset:0;z-index:60;background:rgba(17,18,26,.55);display:flex;align-items:flex-end;justify-content:center;animation:aspvf .2s}
@keyframes aspvf{from{opacity:0}}.aspvs{background:#fff;width:100%;max-width:600px;height:88vh;border-radius:26px 26px 0 0;display:flex;flex-direction:column;overflow:hidden;animation:aspvu .25s ease-out}
@keyframes aspvu{from{transform:translateY(40px)}}.aspvt{display:flex;align-items:center;justify-content:space-between;padding:14px 16px;border-bottom:1px solid #eeecf6}.aspvt b{font-size:16px}
.aspvt button{border:0;background:#f1effa;border-radius:50%;width:34px;height:34px;padding:0;font-size:15px}.aspvf{flex:1;position:relative;background:#fbfaff}
.aspvf iframe{position:absolute;inset:0;width:100%;height:100%;border:0;z-index:1;background:transparent}.aspvh{position:absolute;top:40%;left:0;right:0;text-align:center;padding:0 24px;color:#6d6a86;font-size:13.5px}
.aspvc{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 16px calc(12px + env(safe-area-inset-bottom,0px));border-top:1px solid #eeecf6;font-size:12.5px;color:#4b4866}.aspvc a{flex:none;background:#11121a;color:#fff;text-decoration:none;font-weight:800;border-radius:99px;padding:9px 14px}
.atx{font-size:15.5px;line-height:1.5;color:#2b2945;margin:0 0 10px}.asec{background:#f6f4ff;border-radius:16px;padding:10px 12px;margin-top:8px}.asec b{font-size:14px}.asec p{margin:4px 0 0;font-size:14.5px;line-height:1.45;color:#2b2945}
.afon summary{cursor:pointer;list-style:none;font-size:15px}.afon p,.afon li{font-size:13.5px;line-height:1.45;color:#4b4866}.afon ul{padding-left:18px}.afon a{color:#6b55e0;font-weight:700}
.amet{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:12px 0 4px}.amet div{background:#f6f4ff;border-radius:16px;padding:9px 6px;text-align:center}.amet small{display:block;font-size:11.5px;color:#5c5a7a;font-weight:700}.amet b{display:block;letter-spacing:2px;font-size:14px;color:#6b55e0;margin-top:2px}
.apl{display:grid;gap:2px}.apl .apr{display:flex;align-items:center;gap:10px;padding:8px 2px;border-bottom:1px solid #eeecf6}.apl .apr:last-child{border:0}.apr .agl{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font-size:17px;flex:none;color:#1d1a3a}.apr .grow b{font-size:14.5px}.apr .grow small{display:block;color:#6d6a86;font-size:12px;line-height:1.3}.apr em{font-style:normal;font-size:12px;color:#6d6a86;text-align:right;flex:none}
.aprs{display:grid;gap:8px;margin-top:10px}.aprs a{display:flex;align-items:center;gap:10px;text-decoration:none;background:#f6f4ff;border-radius:16px;padding:12px 14px;color:#1d1a3a;font-weight:800}.aprs a span{font-size:22px}.aprs a i{margin-left:auto;font-style:normal;color:#6b55e0}
.afm label{display:block;font-size:12.5px;font-weight:800;color:#4b4866;margin:12px 0 5px}.afm input[type=date],.afm input[type=time],.afm input[type=text]{width:100%;box-sizing:border-box}
.acs{display:grid;gap:6px;margin-top:8px}.acs button{text-align:left;justify-content:flex-start}.acs button.on{outline:2px solid #6b55e0}
.anote{font-size:12px;color:#6d6a86;line-height:1.4;margin:10px 0 0}
.aelm{display:flex;height:10px;border-radius:99px;overflow:hidden;margin:8px 0 4px}.aelm i{display:block;height:100%}
.aelk{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:12px;color:#5c5a7a}.aelk span b{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:4px}
`;document.head.appendChild(st);
const E=s=>esc(s);
function stars(){let h='';for(let i=0;i<16;i++)h+=`<i class="sx" style="left:${(i*53)%97}%;top:${(i*37)%89}%;animation-delay:${(i%5)*.6}s"></i>`;return h}
function formHTML(){const a=body.astro||{},nt=S.nt!=null?S.nt:!!a.nt,pk=S.pick||(a.lat!=null?{c:a.c,lat:a.lat,lon:a.lon,tz:a.tz}:null);
 return `<div class="card wcard afm"><h2>${a.d?'Editar seus dados de nascimento':'Seus dados de nascimento'}</h2><p class="mini" style="margin:0">Com a data, a hora e a cidade em que você nasceu, o app calcula seu mapa astral: Sol, Lua, ascendente e planetas. Só você vê esses dados.</p>
 <label for="asd">Data de nascimento</label><input type="date" id="asd" value="${E(S.d||a.d||'')}" max="${TODAY}">
 <label for="ast">Hora de nascimento (está na certidão)</label><input type="time" id="ast" value="${E(nt?'':(S.t||a.t||''))}" ${nt?'disabled':''}>
 <div class="chips" style="margin-top:8px"><button data-act="asnt" class="${nt?'on':''}">Não sei a hora</button></div>
 <label for="asq">Cidade onde nasceu</label><div class="row" style="gap:8px;flex-wrap:nowrap"><input type="text" id="asq" value="${E(S.q||'')}" placeholder="Ex.: Maceió" autocomplete="off"><button class="soft" data-act="asfind" style="flex:none">${S.busy?'…':'Buscar'}</button></div>
 ${S.err?`<p class="mini" style="color:#c0392b">${E(S.err)}</p>`:''}
 ${S.res.length?`<div class="acs">${S.res.map((r,i)=>`<button data-act="aspk" data-v="${i}" class="${pk&&pk.lat===r.latitude&&pk.lon===r.longitude?'on':''}">📍 ${E(r.name)}${r.admin1?', '+E(r.admin1):''}${r.country?' · '+E(r.country):''}</button>`).join('')}</div>`:''}
 ${pk?`<p class="mini" style="margin:8px 0 0">Cidade escolhida: <b>${E(pk.c)}</b></p>`:''}
 <div class="two" style="margin-top:14px">${a.d?'<button data-act="ascancel">Cancelar</button>':''}<button class="main" data-act="assave" style="margin:0">Ver meu mapa</button></div>
 <p class="anote">A hora define o ascendente e as casas. Se não souber, o app usa meio-dia e mostra o mapa sem ascendente.</p></div>`}
function wheel(c){const R=150,cx=160,cy=160,base=c.an?c.an.asc:c.ref*30,ang=l=>(180+(N360(l)-base))*RAD,P=(r,l)=>[cx+r*Math.cos(ang(l)),cy-r*Math.sin(ang(l))];let s='';
 for(let i=0;i<12;i++){const a0=i*30,a1=a0+30,[x0,y0]=P(R,a0),[x1,y1]=P(R,a1),[x2,y2]=P(R-30,a1),[x3,y3]=P(R-30,a0);
  s+=`<path d="M${x0} ${y0}A${R} ${R} 0 0 0 ${x1} ${y1}L${x2} ${y2}A${R-30} ${R-30} 0 0 1 ${x3} ${y3}Z" fill="${ELC[SG[i][3]]}" fill-opacity=".35" stroke="#fff" stroke-width="1.5"/>`;
  const[tx,ty]=P(R-15,a0+15);s+=`<text x="${tx}" y="${ty}" text-anchor="middle" dominant-baseline="central" font-size="15" fill="#2b2945">${SG[i][2]}&#xFE0E;</text>`}
 s+=`<circle cx="${cx}" cy="${cy}" r="${R-30}" fill="#fbfaff" stroke="#e4e0f5"/><circle cx="${cx}" cy="${cy}" r="${R-78}" fill="none" stroke="#ece9f8"/>`;
 if(c.an){[[c.an.asc,'ASC'],[c.an.mc,'MC']].forEach(([l,t])=>{const[x0,y0]=P(R-30,l),[x1,y1]=P(R-78,l),[tx,ty]=P(R-86,l);s+=`<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="#6b55e0" stroke-width="2"/><text x="${tx}" y="${ty}" font-size="9" font-weight="800" fill="#6b55e0" text-anchor="middle" dominant-baseline="central">${t}</text>`})}
 const L=PL.map(([b,n,g])=>({b,g,l:c.p[b].lon})).sort((a,b)=>a.l-b.l),pos=[];L.forEach(o=>{let l=o.l;pos.forEach(q=>{if(Math.abs(((l-q+540)%360)-180)<8)l=q+8});pos.push(l);o.d=l});
 L.forEach(o=>{const[x,y]=P(R-48,o.d),[px,py]=P(R-31,o.l);s+=`<line x1="${px}" y1="${py}" x2="${x}" y2="${y}" stroke="#c9c2ee" stroke-width="1"/><circle cx="${x}" cy="${y}" r="11" fill="#fff" stroke="#d9d3f3"/><text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-size="13" fill="#1d1a3a">${o.g}&#xFE0E;</text>`});
 return `<svg class="awh" viewBox="0 0 320 320" role="img" aria-label="Roda do mapa astral">${s}</svg>`}
const dots=n=>'●'.repeat(n)+'○'.repeat(5-n);
const PH=p=>p<22.5?['🌑','Lua nova']:p<67.5?['🌒','Lua crescente']:p<112.5?['🌓','Quarto crescente']:p<157.5?['🌔','Crescente gibosa']:p<202.5?['🌕','Lua cheia']:p<247.5?['🌖','Minguante gibosa']:p<292.5?['🌗','Quarto minguante']:p<337.5?['🌘','Lua minguante']:['🌑','Lua nova'];
window.astroHTML=function(){
 const a=body.astro;
 if(!a||!a.d||S.edit)return `<div class="ash">${stars()}<h1>Seu céu ✨</h1><p>Monte seu mapa astral completo e receba o horóscopo do dia feito em cima dele.</p></div>${formHTML()}`;
 let c,dy;try{c=chartOf(a);dy=dailyOf(c)}catch(e){return `<div class="card">Não consegui calcular o mapa agora. Recarregue a página.</div>`}
 const sS=SG[c.p.Sun.s],sM=SG[c.p.Moon.s],sA=c.an?SG[sgn(c.an.asc)]:null,d=parse(TODAY).toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'}),ph=PH(dy.ph);
 const head=`<div class="ash">${stars()}<h1>Seu céu ✨</h1><p>${E(a.c||'')} · ${parse(a.d).toLocaleDateString('pt-BR')}${a.nt?' · hora desconhecida':' · '+E(a.t)}</p>
 <div class="ab3"><div><small>Sol</small><b>${sS[2]}&#xFE0E;</b><span>${sS[1]}</span></div><div><small>Lua</small><b>${sM[2]}&#xFE0E;</b><span>${sM[1]}</span></div><div><small>Ascendente</small><b>${sA?sA[2]+'&#xFE0E;':'?'}</b><span>${sA?sA[1]:'sem hora'}</span></div></div></div>`;
 const ad=advOf(dy),why=`<div class="ahz"><div class="ait"><span>☽&#xFE0E;</span><p>${c.an?MOONH[dy.mh-1]:MOONH[dy.mh-1].replace('pela sua casa '+dy.mh,'pelo seu setor '+dy.mh+' (contado a partir do seu signo solar)')} Hoje a Lua está em ${SG[sgn(dy.tr.Moon)][1]}.</p></div>${dy.hits.slice(0,4).map(h=>`<div class="ait"><span>${PL.find(x=>x[0]===h.t)[2]}&#xFE0E;</span><p>${E(hitTxt(h))}</p></div>`).join('')}${dy.rx.includes('Mercury')?'<div class="ait"><span>☿&#xFE0E;</span><p>Mercúrio está retrógrado: revise mensagens antes de enviar, confirme horários e evite assinar coisas no impulso.</p></div>':''}</div>`;
 const hz=`<div class="card wcard"><h2>Seu dia pelo seu mapa</h2><p class="mini" style="margin:0 0 6px">${E(d[0].toUpperCase()+d.slice(1))} · ${ph[0]} ${ph[1]}</p>
 <div class="adt">${E(ad.t)}</div>
 <div class="acon"><small>💡 Conselho do dia</small><p>${E(ad.con)}</p></div>
 <div class="abc"><div><small>✅ Bom para</small><ul>${ad.bom.map(x=>`<li>${E(x[0].toUpperCase()+x.slice(1))}</li>`).join('')}</ul></div><div><small>⚠️ Cuidado com</small><ul>${ad.cui.map(x=>`<li>${E(x[0].toUpperCase()+x.slice(1))}</li>`).join('')}</ul></div></div>
 <div class="arows">${[['amor','💗','Amor'],['trab','💼','Trabalho e estudos'],['ener','⚡','Energia e treino']].map(([k,e,n])=>`<div class="arow"><div class="row sp"><b>${e} ${n}</b><i>${dots(dy.sc[k])}</i></div><p>${SCT[k][dy.sc[k]-1]}</p></div>`).join('')}</div>
 <details class="awhy"><summary>Por quê? Veja o que está no céu hoje</summary>${why}<p class="anote">Feito a partir das posições reais dos planetas hoje comparadas com o seu mapa (trânsitos).</p></details></div>`;
 const opts=[['sol',sS,'Sol']].concat(sA?[['asc',sA,'Ascendente']]:[]),ck=S.hs&&opts.find(o=>o[0]===S.hs)?S.hs:'sol',cg=opts.find(o=>o[0]===ck),shz=signHz(SG.indexOf(cg[1]));
 const sgc=`<div class="card wcard"><h2>Horóscopo de ${cg[1][1]}</h2>${opts.length>1?`<div class="chips" style="margin:2px 0 10px">${opts.map(o=>`<button data-act="ashs" data-v="${o[0]}" class="${o[0]===ck?'on':''}">${o[1][2]}&#xFE0E; ${o[2]} em ${o[1][1]}</button>`).join('')}</div>`:''}
 <p class="mini" style="margin:0 0 8px">${E(d[0].toUpperCase()+d.slice(1))} · Lua em ${shz.moon}</p>
 <p class="atx">${E(shz.open)}</p><div class="asec"><b>💗 Amor</b><p>${E(shz.amor)}</p></div><div class="asec"><b>💼 Trabalho e estudos</b><p>${E(shz.trab)}</p></div><div class="asec"><b>🌿 Bem-estar</b><p>${E(shz.bem)}</p></div>
 ${opts.length>1?'<p class="anote">Dica dos astrólogos: leia o do Sol e o do ascendente. O do ascendente costuma ser o mais certeiro.</p>':''}</div>`;
 const fon=`<details class="card wcard afon"><summary><b>📚 De onde vem este horóscopo</b></summary><p>Todo dia o app recalcula onde estão o Sol, a Lua e os planetas, com a Astronomy Engine, uma biblioteca de cálculo astronômico de alta precisão. Nada é sorteado: o texto muda porque o céu muda.</p><p>O <b>horóscopo do signo</b> segue o método dos horóscopos de jornal: as 12 casas são contadas a partir do seu signo (do Sol ou do ascendente) e o texto fala da casa por onde passam a Lua, Vênus, o Sol e Marte, e dos aspectos entre eles. O <b>seu dia pelo seu mapa</b> compara o céu de hoje com o seu mapa de nascimento (trânsitos).</p><p>Os significados das casas, planetas e aspectos seguem a astrologia ocidental clássica. Os textos foram escritos para o app com base nestas referências:</p><ul><li><a href="https://www.personare.com.br/casas-astrologicas-m7057" target="_blank" rel="noopener">Personare: Casas Astrológicas e o significado de cada uma</a></li><li><a href="https://www.personare.com.br/conteudo/como-ler-o-horoscopo-m109438" target="_blank" rel="noopener">Personare: como ler o horóscopo (Sol, Lua e ascendente)</a></li><li><a href="https://www.astro.com/cgi/xa.cgi/faq/fq_fh_dh_legend_p.htm?lang=t" target="_blank" rel="noopener">Astrodienst (astro.com): horóscopo diário e trânsitos</a></li><li><a href="https://github.com/cosinekitty/astronomy" target="_blank" rel="noopener">Astronomy Engine: cálculo das posições dos astros</a></li></ul><p>Astrologia é para inspirar e se conhecer melhor; não substitui orientação médica, psicológica ou financeira.</p></details>`;
 const pr=`<div class="card wcard"><h2>Horóscopo da Personare</h2><p class="mini" style="margin:0">A Personare é um dos maiores sites de astrologia do Brasil, com astrólogos próprios, e o horóscopo dela sai em jornais como Band e O Povo. Toque para ler o do seu Sol e o do seu ascendente no site deles, com o texto completo:</p>
 <div class="aprs"><a href="https://www.personare.com.br/horoscopo-do-dia/${sS[0]}" target="_blank" rel="noopener"><span>${sS[2]}&#xFE0E;</span>Sol em ${sS[1]}<i>abrir ↗</i></a>${sA&&sA[0]!==sS[0]?`<a href="https://www.personare.com.br/horoscopo-do-dia/${sA[0]}" target="_blank" rel="noopener"><span>${sA[2]}&#xFE0E;</span>Ascendente em ${sA[1]}<i>abrir ↗</i></a>`:''}</div></div>`;
 const big=`<div class="card wcard"><h2>Seu trio principal</h2><div class="ahz">
 <div class="ait"><span>☉&#xFE0E;</span><p><b>Sol em ${sS[1]}</b>, casa ${c.p.Sun.h}: sua essência tem ${TRAIT[c.p.Sun.s]}. Você brilha mais na área de ${HS[c.p.Sun.h-1]}.</p></div>
 <div class="ait"><span>☽&#xFE0E;</span><p><b>Lua em ${sM[1]}</b>${a.nt?'':', casa '+c.p.Moon.h}: para ficar bem, você precisa de ${NEED[c.p.Moon.s]}.</p></div>
 ${sA?`<div class="ait"><span>↑</span><p><b>Ascendente em ${sA[1]}</b>: à primeira vista, as pessoas te percebem ${LOOK[sgn(c.an.asc)]}.</p></div>`:'<div class="ait"><span>↑</span><p>Sem a hora de nascimento não dá para saber o ascendente. Se descobrir a hora, edite seus dados.</p></div>'}</div></div>`;
 const tot=Object.values(c.el).reduce((x,y)=>x+y,0),elm=`<div class="aelm">${Object.entries(c.el).map(([k,v])=>`<i style="width:${v/tot*100}%;background:${ELC[k]}"></i>`).join('')}</div><div class="aelk">${Object.entries(c.el).map(([k,v])=>`<span><b style="background:${ELC[k]}"></b>${k[0].toUpperCase()+k.slice(1)} ${Math.round(v/tot*100)}%</span>`).join('')}</div>`;
 const map=`<div class="card wcard"><h2>Seu mapa astral</h2>${wheel(c)}${elm}<div class="apl" style="margin-top:10px">${PL.map(([b,n,g,m])=>{const x=c.p[b],s=SG[x.s];return `<div class="apr"><span class="agl" style="background:${ELC[s[3]]}55">${g}&#xFE0E;</span><div class="grow"><b>${n} em ${s[1]}</b>${x.rx?' <small style="display:inline;color:#c0392b">℞ retrógrado</small>':''}<small>${m}</small></div><em>${dms(x.lon)}${a.nt&&b==='Moon'?'*':''}<br>casa ${x.h}</em></div>`}).join('')}
 ${c.an?`<div class="apr"><span class="agl" style="background:#e7e2ff">↑</span><div class="grow"><b>Ascendente em ${sA[1]}</b><small>a primeira impressão que você passa</small></div><em>${dms(c.an.asc)}</em></div><div class="apr"><span class="agl" style="background:#e7e2ff">MC</span><div class="grow"><b>Meio do céu em ${SG[sgn(c.an.mc)][1]}</b><small>vocação e como você quer ser reconhecida</small></div><em>${dms(c.an.mc)}</em></div>`:''}</div>
 <p class="anote">${a.nt?'Sem hora: casas contadas a partir do signo solar, e a Lua (*) pode estar alguns graus diferente. ':'Casas pelo sistema de signos inteiros. '}Posições calculadas no app com a Astronomy Engine.</p>
 <button class="soft" data-act="asedit" style="margin-top:10px;width:100%">Editar dados de nascimento</button></div>`;
 return head+sgc+hz+pr+big+map+fon};
window.astroAct=function(act,v,a){
 if(!/^as/.test(act))return false;
 const rd=()=>{const d=document.getElementById('asd'),t=document.getElementById('ast'),q=document.getElementById('asq');if(d)S.d=d.value;if(t)S.t=t.value;if(q)S.q=q.value};
 if(act==='asview'){const g=SG.find(x=>x[0]===v);if(!g)return true;window.event&&window.event.preventDefault&&window.event.preventDefault();const u='https://www.personare.com.br/horoscopo-do-dia/'+g[0];
  let o=document.getElementById('aspv');if(o)o.remove();o=document.createElement('div');o.id='aspv';o.className='aspv';
  o.innerHTML=`<div class="aspvs"><div class="aspvt"><b>${g[2]}&#xFE0E; Horóscopo de ${g[1]}</b><button data-act="asvclose" aria-label="Fechar">✕</button></div><div class="aspvf"><iframe src="${u}" title="Horóscopo do dia de ${g[1]} na Personare" referrerpolicy="no-referrer-when-downgrade"></iframe><p class="aspvh">Carregando a página da Personare… Se não aparecer, toque em “Abrir no site”.</p></div><div class="aspvc"><span>Conteúdo e créditos: <b>Personare</b> (personare.com.br)</span><a href="${u}" target="_blank" rel="noopener">Abrir no site ↗</a></div></div>`;
  o.addEventListener('click',e=>{if(e.target===o)o.remove()});document.body.appendChild(o);document.body.style.overflow='hidden';return true}
 if(act==='asvclose'){const o=document.getElementById('aspv');if(o)o.remove();document.body.style.overflow='';return true}
 if(act==='ashs'){S.hs=v;render();return true}
 if(act==='asedit'){const x=body.astro||{};S={edit:true,q:'',res:[],busy:false,err:'',pick:null,nt:!!x.nt};render();window.scrollTo(0,0);return true}
 if(act==='ascancel'){S.edit=false;render();return true}
 if(act==='asnt'){rd();body.astro=Object.assign({},body.astro||{});S.nt=!(S.nt!=null?S.nt:body.astro.nt);const t=document.getElementById('ast');if(t){t.disabled=S.nt;if(S.nt)t.value=''}a.classList.toggle('on',S.nt);return true}
 if(act==='asfind'){rd();const q=(S.q||'').trim();if(q.length<2){S.err='Digite o nome da cidade.';render();return true}S.busy=true;S.err='';render();
  fetch('https://geocoding-api.open-meteo.com/v1/search?count=6&language=pt&format=json&name='+encodeURIComponent(q)).then(r=>r.json()).then(j=>{S.res=(j.results||[]).filter(r=>r.timezone);if(!S.res.length)S.err='Não achei essa cidade. Tente só o nome, sem estado.'}).catch(()=>{S.err='Sem conexão para buscar a cidade agora.'}).finally(()=>{S.busy=false;render();const d=document.getElementById('asd'),t=document.getElementById('ast');if(d&&S.d)d.value=S.d;if(t&&S.t)t.value=S.t});return true}
 if(act==='aspk'){rd();const r=S.res[+v];if(r)S.pick={c:r.name+(r.admin1?', '+r.admin1:''),lat:r.latitude,lon:r.longitude,tz:r.timezone};render();const d=document.getElementById('asd'),t=document.getElementById('ast');if(d&&S.d)d.value=S.d;if(t&&S.t)t.value=S.t;return true}
 if(act==='assave'){rd();const x=body.astro||{},nt=S.nt!=null?S.nt:!!x.nt,pk=S.pick||(x.lat!=null?{c:x.c,lat:x.lat,lon:x.lon,tz:x.tz}:null);
  if(!S.d){S.err='Coloque a data de nascimento.';render();return true}if(!nt&&!S.t){S.err='Coloque a hora ou marque “Não sei a hora”.';render();return true}if(!pk){S.err='Busque e toque na cidade onde você nasceu.';render();return true}
  body.astro={d:S.d,t:nt?'':S.t,nt,c:pk.c,lat:pk.lat,lon:pk.lon,tz:pk.tz};queueBody();S={edit:false,q:'',res:[],busy:false,err:'',pick:null};render();window.scrollTo(0,0);return true}
 return false};
})();
