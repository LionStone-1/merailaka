const pptxgen = require('pptxgenjs');
const path = require('node:path');
const fs = require('node:fs');

const pptx = new pptxgen();
pptx.layout = 'LAYOUT_WIDE';
pptx.title = 'Mera Elaka — Civic Case File';
pptx.subject = 'Entrepreneur ideation hackathon pitch';
pptx.author = 'Mera Elaka';
pptx.lang = 'en-IN';
const X=.66, R=12.67;
const C={paper:'F2EDE4',white:'FFFDF8',ink:'16130E',orange:'A64E00',orangeLite:'FFC887',line:'C9BFB0',muted:'60554A',dark:'211C15',dim:'D8CCBA',green:'24643C'};
const st=pptx.ShapeType;
const asset=(n)=>path.join(__dirname,'assets',n);
const live='https://merailaka.vercel.app/civic-help?gba_corporation=4&gba_ward=11';
const sw='https://www.janaagraha.org/work/swachhata-technology-platform/';
const wb='https://www.worldbank.org/en/news/press-release/2022/11/14/india-s-urban-infrastructure-needs-to-cross-840-billion-over-next-15-years-new-world-bank-report';
function tx(s,t,x,y,w,h,o={}) {s.addText(t,{x,y,w,h,fontFace:'Aptos',fontSize:20,margin:0,color:C.ink,valign:'mid',breakLine:false,...o});}
function mono(s,t,x,y,w,h,o={}) {tx(s,t,x,y,w,h,{fontFace:'Consolas',fontSize:11,bold:true,charSpacing:1,...o});}
function line(s,x1,y1,x2,y2,color=C.line,width=.8) {s.addShape(st.line,{x:x1,y:y1,w:x2-x1,h:y2-y1,line:{color,width}});}
function rect(s,x,y,w,h,fill,stroke=fill) {s.addShape(st.rect,{x,y,w,h,fill:{color:fill},line:{color:stroke,width:.7}});}
function dot(s,x,y,d,fill,stroke=fill) {s.addShape(st.ellipse,{x,y,w:d,h:d,fill:{color:fill},line:{color:stroke,width:1.2}});}
function photo(s,f,x,y,w,h,altText) {s.addImage({path:f,x,y,w,h,altText});}
function contain(s,f,x,y,w,h,altText) {
  const png=fs.readFileSync(f), iw=png.readUInt32BE(16), ih=png.readUInt32BE(20);
  const k=Math.min(w/iw,h/ih), dw=iw*k, dh=ih*k;
  photo(s,f,x+(w-dw)/2,y+(h-dh)/2,dw,dh,altText);
}
function slide(n,label,dark=false) {const s=pptx.addSlide();s.background={color:dark?C.dark:C.paper};const rule=dark?'5A4C3E':C.line;
  line(s,X,.85,R,.85,rule);line(s,X,6.99,R,6.99,rule);
  mono(s,'MERA ELAKA',X,.35,3,.22,{color:dark?C.orangeLite:C.orange});
  mono(s,label,7.44,.35,5.23,.22,{color:dark?C.dim:C.muted,align:'right'});
  mono(s,n>9?'BACKUP  /  Q&A':'ENTREPRENEUR IDEATION HACKATHON',X,7.13,11,.17,{fontSize:9,color:dark?C.dim:C.muted});
  mono(s,String(n).padStart(2,'0'),12.05,7.08,.62,.27,{color:dark?C.orangeLite:C.orange,align:'right'});return s;
}
function head(s,title,sub) {tx(s,title,X,1.06,12,1.12,{fontSize:42,bold:true});if(sub)tx(s,sub,X,2.15,12,.42,{fontSize:19,color:C.muted});}
function notes(s,t){s.addNotes(t.split('\n'));}
function tag(s,t,x,y,w,o={}) {const fill=o.dark?C.orangeLite:C.orange;rect(s,x,y,w,.34,fill);mono(s,t,x+.12,y+.025,w-.24,.28,{fontSize:10,color:o.dark?C.ink:C.white,charSpacing:.5});}
function box(s,number,title,detail,x,y,w){line(s,x,y,x+w,y,C.line);mono(s,number,x,y+.17,w,.2,{color:C.orange});tx(s,title,x,y+.54,w,.87,{fontSize:27,bold:true,valign:'top'});tx(s,detail,x,y+1.53,w,1.03,{fontSize:18,color:C.muted,valign:'top'});}
function source(s,t,url,x=X,y=6.65,w=10){tx(s,t,x,y,w,.19,{fontSize:9,color:C.muted,hyperlink:{url}});}

// 01 — Cover: actual map crop and an explicitly illustrative pin.
{
 const s=slide(1,'THE CIVIC CASE FILE');
 photo(s,asset('ward-crop.png'),6.79,.86,5.88,5.77,'Bengaluru ward map from Mera Elaka');
 rect(s,6.79,6.46,5.88,.35,C.white);
 tx(s,'© OpenStreetMap contributors · GBA wards: OpenCity',6.93,6.52,5.57,.16,{fontSize:9,color:C.muted});
 dot(s,9.27,3.58,.35,C.orange,C.white);rect(s,9.78,3.58,2.09,.34,C.white);mono(s,'ILLUSTRATIVE PIN',9.89,3.63,1.91,.2,{fontSize:9,color:C.orange,charSpacing:.4});
 tag(s,'CASE 01  /  BENGALURU',X,1.36,2.61);
 tx(s,'The streetlight\nis out.',X,1.98,6.08,1.79,{fontSize:55,bold:true});
 tx(s,'Who do I call?',X,3.93,5.75,.87,{fontSize:47,bold:true,color:C.orange});
 tx(s,'We built Mera Elaka to help you\nreport it and follow up.',X,5.28,5.43,.69,{fontSize:23,color:C.muted});
 notes(s,'FOUNDER 1 • 0:00–0:25\nQuick show of hands: if the streetlight outside this venue stopped working tonight, would you know who to call? We’re the two people behind Mera Elaka. We started building it because finding the right place to report a problem shouldn’t be a job in itself.');
}
// 02 — The workflow breaks, not the resident.
{
 const s=slide(2,'THE RESIDENT’S JOB');head(s,'You called on Monday. Now it’s Friday.','When you call back, will you have to explain everything again?');
 const items=[['01','Find who\nhandles it','Which office owns this particular light?'],['02','Get it\nfiled','Which channel and what details does it need?'],['03','Keep the\nreference','Where did that complaint number go?'],['04','Follow up','The ticket says closed. Is the light working?']];
 for(let i=0;i<4;i++)box(s,...items[i],X+i*3.06,3.13,2.84);
 rect(s,X,5.85,12.01,.67,C.ink);tx(s,'We can’t repair the light. We can help you make the call and keep the reference.',X+.22,5.98,11.58,.36,{fontSize:22,bold:true,color:C.white});
 notes(s,'FOUNDER 1 • 0:25–1:10\nSay you made the call on Monday. On Friday the light is still out. Now you need the number you rang, the reference they gave you, and the details you already explained. We can’t promise a repair. We can make that second call easier. Here’s what that looks like.');
}
// 03 — Real screenshot, with an explicit no-network path.
{
 const s=slide(3,'DEMO  /  BENGALURU');
 tx(s,'Let me show you\none streetlight.',X,1.28,5.35,1.53,{fontSize:39,bold:true});
 const steps=[['01','Choose a place and issue'],['02','Copy details for the authority'],['03','Save a reference for follow-up']];
 steps.forEach(([n,t],i)=>{let top=3.03+i*.65;line(s,X,top,5.76,top);mono(s,n,X,top+.18,.4,.22,{color:C.orange});tx(s,t,X+.55,top+.12,4.67,.34,{fontSize:20,bold:true});});
 tx(s,'Adding a public map report does not file an official complaint.',X,5.21,5.18,.64,{fontSize:17,color:C.muted});
 rect(s,X,6.15,2.35,.42,C.orange);tx(s,'Open live Civic Help ↗',X+.14,6.23,2.09,.23,{fontSize:14,bold:true,color:C.white,hyperlink:{url:live}});
 tx(s,'Offline demo →',3.35,6.23,2.39,.23,{fontSize:15,bold:true,color:C.orange,hyperlink:{slide:10}});
 contain(s,asset('handoff-crop.png'),6.13,1.12,6.54,5.25,'Actual Bengaluru Civic Help screen showing broken streetlight, suggested first contact and copy complaint details');
 mono(s,'LIVE PRODUCT CAPTURE  /  ILLUSTRATIVE CASE',6.18,6.53,6.38,.24,{fontSize:9,color:C.muted});
 notes(s,'FOUNDER 1 • 1:10–3:10 • LIVE OR SLIDES 10–11\nThe public production Civic Help route was rehearsed in a clean browser, with a fictional reference. If you separately verify authenticated access to the newer pilot preview, you can show its explicit Contact the authority versus Add to the public map choice. Do not rely on the protected URL in front of judges.\n0:00–0:25: Open the public demo link, preselect Jayanagar East, choose Broken streetlight and type a demo landmark.\n0:25–0:55: Point out Suggested first contact and Copy complaint details. The helpline can confirm ownership; we do not guarantee the agency or submit a complaint. Do not call or open external filing during the demo.\n0:55–1:40: Save DEMO-1533-001; show the reference, follow-up date or draft. Say it is fictional and device-local. No automatic agency status.\n1:40–2:00: Return to the deck. If internet fails, use slides 10–11 or the stills, then resume at slide 4. Handoff: “Now let’s talk about how we make this work in a second city, and who pays to keep it useful.”');
}
// 04 — Expansion through different rules, not a fake coverage map.
{
 const s=slide(4,'THE INDIA VISION');head(s,'Who gets the call depends on the city.','We started in Bengaluru. Here’s what changes when we take the same question to Delhi.');
 line(s,6.59,2.91,6.59,5.78,C.line);
 tag(s,'BENGALURU  /  WORKING BASELINE',X,3.03,3.62);tag(s,'DELHI  /  DEVELOPMENT WORK',6.95,3.03,3.42);
 tx(s,'369 ward boundaries',X,3.65,5.82,.58,{fontSize:30,bold:true});
 tx(s,'Ward context, official handoff and follow-up in Civic Help.',X,4.31,5.34,.83,{fontSize:22,color:C.muted,valign:'top'});
 tx(s,'Multiple civic jurisdictions',6.95,3.65,5.47,.58,{fontSize:29,bold:true});
 tx(s,'Municipal and agency routes differ. Parliamentary boundaries don’t determine asset ownership.',6.95,4.31,5.54,1.02,{fontSize:22,color:C.muted,valign:'top'});
 line(s,X,5.77,R,5.77);tx(s,'Gwalior: we want to hear from you before we suggest a local number.',X,6.04,11.96,.45,{fontSize:23,bold:true,color:C.orange});
 notes(s,'FOUNDER 2 • 3:10–4:00\nIn Bengaluru we can show your ward, but a line on a map doesn’t prove who owns a light. Delhi makes that distinction even clearer: the right office can change with the road or the authority maintaining it. Delhi is still in development. Here in Gwalior, we’d rather hear how you report things than pretend we already know the local route.');
}
// 05 — One sourced demand signal, not inflated TAM.
{
 const s=slide(5,'EVIDENCE  /  NOT OUR TRACTION',true);
 mono(s,'JANAAGRAHA’S SWACHHATA PROGRAMME',X,1.35,11,.25,{color:C.dim});
 tx(s,'2.7 crore+',X,1.72,11.7,1.98,{fontSize:108,bold:true,color:C.orangeLite});
 tx(s,'cumulative complaints reported by the programme',X,3.93,11.9,.65,{fontSize:29,bold:true,color:C.white});
 line(s,X,4.94,R,4.94,'5A4C3E');
 tx(s,'People already file complaints online. Where do they still lose time?',X,5.22,11.38,.86,{fontSize:27,bold:true,color:C.white});
 tx(s,'Source: Janaagraha · cumulative programme figure, not Mera Elaka usage or market size',X,6.51,11.7,.24,{fontSize:11,color:C.dim,hyperlink:{url:sw}});
 notes(s,'FOUNDER 2 • 4:00–4:50\nThis number belongs to Swachhata, not to us. Janaagraha reports more than 2.7 crore complaints through that programme. So the question for us isn’t whether people ever report problems online. It’s whether the person who doesn’t know where to start gets to the right place faster with our help.');
}
// 06 — Buyer and reason to pay.
{
 const s=slide(6,'BUSINESS MODEL');head(s,'We’ll keep the resident’s side free.','Would an association pay to keep track of the cases its volunteers already handle?');
 tx(s,'When the secretary changes,\nwho has the reference?',X,2.91,7.83,1.55,{fontSize:36,bold:true});
 rect(s,9.1,2.9,3.57,2.41,C.white,C.line);mono(s,'FIRST PRICE TO TEST',9.34,3.2,3.05,.24,{color:C.orange});
 tx(s,'₹1,500',9.31,3.62,3.05,.81,{fontSize:45,bold:true});tx(s,'per organisation / month',9.34,4.47,3.07,.36,{fontSize:16,color:C.muted});
 line(s,X,4.83,8.64,4.83);tx(s,'We’ll start with associations. Each month we’ll show them which cases are open and who last followed up.',X,5.04,8.45,.96,{fontSize:20});
 tx(s,'₹1,500 is a price we want to try. We haven’t shown that a buyer will pay it.',X,6.37,12.0,.27,{fontSize:15,color:C.muted});
 notes(s,'FOUNDER 2 • 4:50–5:50\nWe don’t want to charge someone to find a public phone number. The buyer we want to meet is the association secretary who gets the same messages every week. We’ll prepare the open-case summary by hand first. Then we’ll ask: would you pay ₹1,500 to have this next month? We don’t know their answer yet.');
}
// 07 — Three measurable milestones.
{
 const s=slide(7,'THE 90-DAY PILOT');head(s,'What we want to learn in 90 days','We’ll start with water, waste and streetlights in Bengaluru and Delhi.');
 const a=[['DAYS 01–35','Finish the workflow','Verify official routes in both pilot areas and make filing and follow-up easier.'],['DAYS 36–65','Watch real use','Compare correct handoffs and time against what residents normally do.'],['DAYS 66–90','Ask for payment','Offer supported follow-up and ask partners to pay to continue.']];
 for(let i=0;i<a.length;i++)box(s,...a[i],X+i*4.07,3.01,3.75);
 rect(s,X,5.72,12.01,.7,C.white,C.line);mono(s,'PILOT TARGETS',X+.23,5.97,2.4,.19,{color:C.orange});tx(s,'6 partner organisations   /   4 using it in multiple weeks   /   2 paying to continue',3.03,5.89,9.36,.35,{fontSize:17,bold:true});
 tx(s,'All figures refer to partner organisations. Targets, not traction.',X,6.56,11.8,.24,{fontSize:12,color:C.muted});
 notes(s,'FOUNDER 2 • 5:50–6:55\nFirst we’ll watch how residents handle these issues without us. Then we’ll compare that with the same task using Mera Elaka. We want six partner groups to try it, four to come back across multiple weeks, and two to pay to continue. Those are goals. A click on a contact number doesn’t tell us anybody filed a complaint.');
}
// 08 — No invented biographies or current role assignments.
{
 const s=slide(8,'THE TEAM');head(s,'There are two of us.','Here’s how we plan to divide the work during the pilot.');
 box(s,'THE PRODUCT','Sit with residents','Watch someone use the tool without coaching. Fix the step that slows them down.',X,3.15,5.62);
 box(s,'ON THE GROUND','Check the local route','Work with associations. Check who takes the complaint and when that advice changes.',6.91,3.15,5.74);
 line(s,X,5.75,R,5.75);tx(s,'If we can’t confirm who handles an issue, we’ll say so.',X,6.02,11.87,.48,{fontSize:23,bold:true,color:C.orange});
 notes(s,'BOTH FOUNDERS • 6:55–7:35\nWe’re a team of two. One job is watching where people get stuck and fixing the software. The other is getting out to local associations and checking whether our advice still holds. Introduce yourselves here in your own words, with one thing each of you actually built or checked.');
}
// 09 — Direct ask, without an unapproved number.
{
 const s=slide(9,'GWALIOR  /  TELL US ABOUT YOUR CITY',true);
 mono(s,'ONE QUESTION FOR THE ROOM',X,1.27,8,.27,{color:C.orangeLite});
 tx(s,'Last time something\nneeded fixing, who\ndid you tell first?',X,1.77,8.05,2.31,{fontSize:43,bold:true,color:C.white});
 tx(s,'Gwalior or your hometown. Even “I didn’t report it” helps us understand what happens.',X,4.39,7.82,.9,{fontSize:23,color:C.dim});
 tx(s,'For investors: back the two-city pilot, or introduce us to an association that handles these cases.',X,5.78,7.85,.76,{fontSize:18,color:C.orangeLite});
 s.addImage({path:asset('survey-qr.png'),x:9.04,y:1.63,w:3.12,h:3.12,altText:'QR code for the Mera Elaka city survey',hyperlink:{url:'https://tally.so/r/peBRKJ'}});
 tx(s,'Share your experience',8.75,5.0,3.70,.4,{fontSize:22,color:C.white,bold:true,align:'center'});
 tx(s,'Scan or visit tally.so/r/peBRKJ',8.68,5.52,3.84,.35,{fontSize:14,color:C.dim,align:'center',hyperlink:{url:'https://tally.so/r/peBRKJ'}});
 notes(s,'FOUNDER 2 • 7:35–8:30\\nBefore we finish, think about the last civic problem you noticed in Gwalior or back home. What did you actually do first? Not reporting it is an answer too. We want to choose which routes to research from what you tell us, not from a guess. With your permission we’ll count your city on a research map, not mark it as a city we serve. If you’re with an association that regularly handles these cases, we’d like to try this with you.\\nStage cue: test the QR from the presentation screen before speaking. Invite people to answer after the pitch and leave this slide up during Q&A. If the venue has no internet, ask the question aloud.');
}
// 10–11 — Offline fallback, also available as standalone captures.
for (const [n,title,file,detail] of [
 [10,'Prepare the official handoff','handoff-crop.png','Choose the issue. Confirm the suggested channel. Copy complaint details.'],
 [11,'Pick up the same case later','follow-up-crop.png','The saved reference and follow-up draft stay on this device.']]) {
 const s=slide(n,'OFFLINE DEMO  /  '+(n===10?'1 OF 2':'2 OF 2'));
 tx(s,title,X,1.12,5.16,2.03,{fontSize:40,bold:true});tx(s,detail,X,3.58,4.84,1.14,{fontSize:24,color:C.muted,valign:'top'});
 tag(s,'FICTIONAL DEMO CASE',X,5.49,2.78);
 tx(s,n===10?'Continue offline demo →':'Return to pitch →',X,6.27,4.8,.32,{fontSize:17,bold:true,color:C.orange,hyperlink:{slide:n===10?11:4}});
 contain(s,asset(file),5.77,1.12,6.9,5.72,`Actual Bengaluru Civic Help screenshot: ${title}`);
 notes(s,'OFFLINE BACKUP • Show only if needed. These are captures of the public Bengaluru baseline, not a claim that any real case was filed. After slide 11 jump back to slide 4.');
}
{
 const s=slide(12,'MARKET & ECONOMICS');head(s,'Size the buyer, not the population.','Testing account economics first. National paying market not measured.');
 const a=[['1,000','reachable accounts'],['× 10%','paid conversion'],['× ₹18,000','annual price']];
 a.forEach(([n,label],i)=>{let x=X+i*4.08;line(s,x,3.08,x+3.74,3.08);tx(s,n,x,3.27,3.7,.78,{fontSize:36,bold:true,color:C.orange});tx(s,label,x,4.13,3.69,.37,{fontSize:20});});
 tx(s,'= ₹18 lakh annualised',X,5.03,11.9,.69,{fontSize:35,bold:true});
 tx(s,'Illustrative scenario. Local operating break-even: 25 accounts on current assumptions; excludes central costs.',X,5.99,11.95,.57,{fontSize:17,color:C.muted});
 notes(s,'APPENDIX\nTest price ₹1,500/month less assumed ₹300 variable cost leaves ₹1,200/month contribution. A ₹30,000/month local operation would require 25 paying organisations to cover those local costs only. The ₹10.35 lakh 90-day pilot budget in the business plan is illustrative, not the raise. Inputs are unverified. No measured national paying TAM.');
}
{
 const s=slide(13,'COMPETITION');head(s,'We don’t replace the official channel.','The position to earn: less work between the tools people already use.');
 const a=[['01','Official portals','They file and resolve eligible cases. Send residents there when they know the right route.'],['02','WhatsApp & neighbours','Fast and familiar. Beat the pinned list on accuracy and follow-through.'],['03','Society helpdesks','Already manage cases. Embed verified external guidance when their workflow already works.']];
 a.forEach((it,i)=>box(s,...it,X+i*4.07,2.96,3.77));
 source(s,'Swachhata-MoHUA / Janaagraha',sw,X,5.83,4.0);source(s,'Mygate — society-management example','https://mygate.com/',4.76,5.83,5.2);
 tx(s,'The agency owns filing and status. We own the quality of our guidance.',X,6.28,11.68,.4,{fontSize:20,bold:true,color:C.orange});
 notes(s,'APPENDIX\nWhere the official portal is already a good answer, don’t make users go through another form. Our public evidence covers first-party features, not competitor usage comparisons or prices. See docs/india-market-evidence.md.');
}
{
 const s=slide(14,'TRUST & ROADMAP');head(s,'Automate only what we can verify.','A reminder, a resident’s update and an agency status are different things.');
 const a=[['NOW','Source-linked routes','Guest access, manual handoff and device-local references in the Bengaluru baseline.'],['PILOT','Assisted chat','Try human-reviewed WhatsApp text or voice. AI interprets and drafts, not decides the authority.'],['LATER','Agency integration','Authorised filing/status only when supported. Offer opt-in reminders and secure shared workspaces.']];
 a.forEach((it,i)=>box(s,...it,X+i*4.07,2.98,3.77));
 line(s,X,5.75,R,5.75);tx(s,'Agency closed ≠ resident confirmed fixed.',X,6.02,10.7,.42,{fontSize:24,bold:true,color:C.orange});
 notes(s,'APPENDIX\nNo automatic filing, notifications or WhatsApp assistant in the demonstrated flow. Keep references private and out of public APIs or ads. Verify official routing by locality and source; when unresolved, show uncertainty and a fallback. Public evidence: World Bank projects about 600 million urban residents by 2036; this is context, not our market size.');
 source(s,'World Bank: India urban infrastructure and population context',wb,X,6.63,9.2);
}

pptx.writeFile({fileName:path.join(__dirname,'Mera-Elaka-Gwalior.pptx')}).catch(e=>{console.error(e);process.exitCode=1;});
