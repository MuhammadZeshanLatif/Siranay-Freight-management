import fs from 'node:fs/promises';
import path from 'node:path';
import { Workbook, SpreadsheetFile } from '@oai/artifact-tool';

const root = 'E:/Projects/Siranay-Freight-management';
const md = await fs.readFile(path.join(root, 'usa-heavy-equipment-leads.md'), 'utf8');
const raw = [...md.matchAll(/^\| (\d+) \| ([^|]+) \| ([^|]+) \| ([^|]+) \| \[([^\]]+)\]\(([^)]+)\) \|$/gm)]
  .map(m => ({n:Number(m[1]),name:m[2].trim(),market:m[3].trim(),signal:m[4].trim(),evidence:m[6]}));
if (raw.length !== 50) throw new Error(`Expected 50 source rows, got ${raw.length}`);

const details = {
  'EquipmentShare':['https://www.equipmentshare.com','https://www.linkedin.com/company/equipmentshare/','Columbia, MO','Rental fleet','Excavators, wheel loaders, skid steers, forklifts, aerial lifts'],
  'United Rentals':['https://www.unitedrentals.com','https://www.linkedin.com/company/united-rentals','Stamford, CT','Rental fleet','Excavators, skid steers, forklifts, aerial lifts, earthmoving'],
  'Herc Rentals':['https://www.hercrentals.com','https://www.linkedin.com/company/hercrentalsinc','Bonita Springs, FL','Rental fleet','Excavators, loaders, forklifts, aerial lifts'],
  'Sunstate Equipment':['https://www.sunstateequip.com','https://www.linkedin.com/company/sunstate-equipment','Phoenix, AZ','Rental fleet','Excavators, loaders, forklifts, aerial lifts'],
  'Sunbelt Rentals':['https://www.sunbeltrentals.com','https://www.linkedin.com/company/sunbelt-rentals','Fort Mill, SC','Rental fleet','Excavators, skid steers, forklifts, aerial lifts'],
  'RDO Equipment Co.':['https://www.rdoequipment.com','https://www.linkedin.com/company/rdo-equipment-co-','Fargo, ND','Dealer-owned rental fleet','Excavators, dozers, loaders, graders'],
  'Aaction Rents':['https://www.aactionrents.com','https://www.linkedin.com/company/aaction-rents','Windsor, CA','Rental fleet','Skid steers, tractors, forklifts, compact equipment'],
  'Durante Equipment':['https://www.duranteequip.com','https://www.linkedin.com/company/duranteequipment','Hollywood, FL','Rental fleet','Excavators, track loaders, skid steers, forklifts'],
  'Cowin Equipment':['https://cowin.com','https://www.linkedin.com/company/cowin-equipment-company','Birmingham, AL','Dealer-owned rental fleet','Excavators, wheel loaders, articulated haulers, road equipment'],
  'Herzog Contracting':['https://www.herzogcompanies.com','https://www.linkedin.com/company/herzogcompanies','St. Joseph, MO','Construction contractor','Civil, rail, paving equipment'],
  'Echo Technologies':['https://www.hddassets.com','https://www.linkedin.com/company/echo_technologies/','Kennesaw, GA','Contractor fleet liquidation','HDD drills, mini excavators, trucks, trailers'],
  'IronSmith Equipment':['https://www.ironsmithequipment.com','','','Rental fleet','Excavators, construction equipment'],
  'American Scissor Lift':['https://www.americanscissor.com','','','Rental fleet','Scissor lifts, aerial lifts'],
  'American Pride Rental Equipment & Sales':['https://www.ampride.store','https://www.linkedin.com/company/american-pride-rental-equipment-and-sales','Sarasota, FL','Rental fleet','Excavators, skid steers, generators, aerial lifts'],
  'Best Rental':['https://www.bestrentalinc.com','','Fort Collins, CO','Rental fleet','Earthmoving, lifts, compact equipment'],
  'Pioneer Machinery':['https://pioneermch.com','','Woodland, CA','Rental fleet','Excavators, dozers, wheel loaders, graders'],
  'All Star Rents':['https://www.allstarrents.com','','Antioch, CA','Rental fleet','Construction equipment, tools'],
  'Clairemont Equipment':['https://www.clairemontequipment.com','','San Diego, CA','Rental fleet','Telehandlers, rollers, mini excavators'],
  'Ring Power':['https://www.ringpower.com','https://www.linkedin.com/showcase/ring-power-used-equipment/','St. Augustine, FL','Dealer-owned rental fleet','Excavators, loaders, dozers, backhoes'],
  'Holt of California':['https://holtca.com','https://www.linkedin.com/company/holt-of-california','Pleasant Grove, CA','Dealer-owned rental fleet','Excavators, skid steers, loaders, dozers'],
  'Carolina Cat':['https://carolinacat.com','https://www.linkedin.com/company/carolina-cat','Charlotte, NC','Dealer-owned rental fleet','Excavators, articulated trucks, loaders, pavers'],
  'Ohio CAT':['https://www.ohiocat.com','https://www.linkedin.com/company/ohio-cat','Broadview Heights, OH','Dealer-owned rental fleet','Excavators, skid steers, loaders'],
  'Milton CAT':['https://www.miltoncat.com','https://www.linkedin.com/company/milton-cat','Milford, MA','Dealer-owned rental fleet','Excavators, graders, loaders, articulated trucks'],
  'Cleveland Brothers':['https://www.clevelandbrothers.com','https://www.linkedin.com/company/cleveland-brothers-equipment-co','Murrysville, PA','Dealer-owned rental fleet','Excavators, loaders, dozers'],
  'Foley, Inc.':['https://www.foleyinc.com','https://www.linkedin.com/company/foley-cat','Piscataway, NJ','Dealer-owned rental fleet','Excavators, dozers, loaders, backhoes'],
  'Grande Equipment':['https://www.grandeequipment.com','','Johnson City, TX','Rental fleet and seller','Dozers, wheel loaders, excavators, graders'],
  'Red Bull Equipment USA':['https://redbullequipmentusa.com','','Georgetown, TX','Rental fleet and seller','Dozers, graders, excavators, rollers'],
  'USM ReRents':['https://www.usmrerents.com','https://www.linkedin.com/company/usmrerents','Elk Grove Village, IL','Rental fleet','Aerial lifts, telehandlers'],
  'Milton Rents':['https://www.miltonrents.com','','','Rental fleet','Aerial lifts, compact equipment, material handling'],
  'Honey-Do Equipment Rentals':['https://honeydoequipmentrentals.com','','Brooksville, FL','Rental fleet','Skid steers, mini excavators, tractors'],
  'LineLock Equipment':['https://linelockequipment.com','','Greenville, SC','Rental fleet','Skid steers, track loaders, excavators'],
  'Robin Rents':['https://robinrents.com','','','Rental fleet','Construction equipment'],
  'Washington Air Compressor Rental':['https://www.washair.net','','','Rental fleet','Construction equipment, air compressors'],
  'Iron Rental & Supply':['https://www.ironrentalsupply.com','','Tyler, TX','Rental fleet','Skid steers, forklifts, trenchers'],
  "Messick's":['https://www.messicks.com','','','Dealer-owned rental fleet','Excavators, compact tractors, skid loaders'],
  'Brim Tractor':['https://www.brimmachinery.com','','Lynden, WA','Dealer-owned rental fleet','Bobcat mini track loaders, skid steers'],
  'WD Matthews':['https://www.wdmatthews.com','','','Rental fleet','Telehandlers, loaders, forklifts'],
  'Nickell Rental':['https://nickell-rental.squarespace.com','','','Rental fleet','Skid steers, loaders, construction equipment'],
  'DP Equipment':['https://www.dpequipment.com','','Camden, MI','Dealer-owned rental fleet','Track loaders, construction equipment'],
  'NMC Cat':['https://nmccat.com','','Omaha, NE','Dealer-owned rental fleet','Excavators, loaders, skid steers'],
  'Yancey Bros.':['https://www.yanceybros.com','','Austell, GA','Dealer-owned rental fleet','Excavators, loaders, dozers'],
  'Foley Equipment':['https://www.foleyeq.com','https://www.linkedin.com/company/foley-equipment-company','Wichita, KS','Dealer-owned rental fleet','Excavators, loaders, skid steers, telehandlers'],
  'HOLT CAT':['https://www.holtcat.com','','San Antonio, TX','Dealer-owned rental fleet','Excavators, loaders, dozers, backhoes'],
  'Hawthorne Cat':['https://www.hawthornecat.com','','San Diego, CA','Dealer-owned rental fleet','Excavators, dozers, graders, loaders'],
  'Kirby-Smith Machinery':['https://www.kirby-smith.com','https://www.linkedin.com/company/kirby-smith-machinery','Oklahoma City, OK','Dealer-owned rental fleet','Excavators, dozers, loaders, cranes'],
  'Alta Equipment Company':['https://www.altaequipment.com','https://www.linkedin.com/company/altaequipmentcompany','Livonia, MI','Dealer-owned rental fleet','Excavators, wheel loaders, forklifts'],
  'A to Z Equipment Rentals':['https://shop.a-zrentals.com','','Wilmington, NC','Rental fleet and seller','Construction equipment, aerial lifts'],
  'CFE Equipment':['https://www.cfeequipment.com','','','Rental fleet','Forklifts, telehandlers'],
  'Hoffman Equipment':['https://hoffmanequip.com','','Piscataway, NJ','Dealer-owned rental fleet','Excavators, dozers, backhoes, cranes'],
  'Gregory Poole Equipment':['https://www.gregorypoole.com','https://www.linkedin.com/company/gregory-poole-equipment-company','Raleigh, NC','Dealer-owned rental fleet','Excavators, loaders, dozers, forklifts'],
};

const contacts = {
 'EquipmentShare':['Michael Herrera','Used equipment sales specialist','https://www.linkedin.com/in/michael-herrera-punk-rock-and-heavy-equipment',''],
 'United Rentals':['Jon Jordan','Key Account Manager','https://www.linkedin.com/in/jonnyunited','jjordan@ur.com'],
 'Herc Rentals':['Thomas Benner','Used Equipment Sales, wholesale and export accounts','https://www.linkedin.com/in/thomas-benner-268a7b66',''],
 'Sunstate Equipment':['Scott Thomas','Used equipment sales contact','https://www.linkedin.com/in/scottpthomas',''],
 'Sunbelt Rentals':['Gary Groteluschen','Territory and Used Equipment Sales','https://www.linkedin.com/in/gary-groteluschen-59989a40',''],
 'RDO Equipment Co.':['Dennis Howard','Construction equipment division, used equipment specialist','https://www.linkedin.com/in/dennishoward1',''],
 'Durante Equipment':['Tina Caccavale','Outside Sales Account Manager','https://www.linkedin.com/in/tina-caccavale',''],
 'Cowin Equipment':['Tom Powell','Used Equipment Manager','','tpowell@cowin.com'],
 'American Pride Rental Equipment & Sales':['Vince Mattei','Sales and rental contact','https://www.linkedin.com/in/vince-mattei-b982ab102',''],
 'Holt of California':['Mike Dutro','Used construction equipment contact','https://www.linkedin.com/in/ca-mike-dutro-holt-25944290',''],
 'Milton CAT':['Kenny DiRienzo','Corporate Used Equipment Manager','','Kenny_DiRienzo@miltoncat.com'],
 'Cleveland Brothers':['Calum Mcloughlin','Used Equipment Sales Representative, international sales','https://www.linkedin.com/in/calum-mcloughlin-34b529110',''],
 'Foley, Inc.':['Vince Root','Sales Manager','https://www.linkedin.com/in/vinceroot',''],
 'Yancey Bros.':['Luis Alberto Castro Carbajo','International Used Equipment Sales','https://www.linkedin.com/in/luis-alberto-castro-carbajo-mba-4587161b',''],
 'Kirby-Smith Machinery':['Matt Heisel','Used Equipment Sales Manager','',''],
 'Gregory Poole Equipment':['C. McCrea Wallace Jr.','Used and Rental Equipment Manager','https://www.linkedin.com/in/c-mccrea-wallace-jr-93091345',''],
 'Ohio CAT':['Seth Ellis','Rental Store Manager','https://www.linkedin.com/in/seth-ellis-9825b0182',''],
 'Aaction Rents':['Jake Behrens','Sales contact, title unverified','https://www.linkedin.com/in/jake-behrens-11aa40360',''],
};

const high = new Set(['EquipmentShare','United Rentals','Herc Rentals','Sunstate Equipment','Sunbelt Rentals','RDO Equipment Co.','Cowin Equipment','Durante Equipment','Holt of California','Milton CAT','Cleveland Brothers','Foley, Inc.','Yancey Bros.','Kirby-Smith Machinery','Gregory Poole Equipment']);
const extraNotes = {
 'Herc Rentals':'Thomas Benner explicitly mentions wholesale and export accounts; Pakistan eligibility unconfirmed.',
 'Yancey Bros.':'Named contact mentions Latin America/Caribbean used equipment exports; Pakistan eligibility unconfirmed.',
 'Cowin Equipment':'Named manager and business email published on company site; no verified LinkedIn profile found.',
 'Milton CAT':'Named manager and business email published on company site; no verified LinkedIn profile found.',
 'Kirby-Smith Machinery':'Manager named in company LinkedIn post; individual profile URL not verified.',
 'Herzog Contracting':'Company says equipment is usually liquidated on auction sites; direct sale route needs confirmation.',
 'Echo Technologies':'Current liquidation site lists direct sale and inspections; inventory may change quickly.',
 'Sunbelt Rentals':'US company page selected; excludes similarly named UK entity.',
 'Foley, Inc.':'Distinct company from Foley Equipment of Kansas.',
 'Milton Rents':'Related to Milton CAT; verify decision-making entity before outreach.',
};
const secondContacts = [
 ['United Rentals','Cody Walker','Used Equipment Sales','https://www.linkedin.com/in/cody-walker-a67239114',''],
 ['Herc Rentals','Robert Wylie','Used equipment sales contact','https://www.linkedin.com/in/robert-wylie-6a32561b1','robert.wylie@hercrentals.com'],
 ['Sunstate Equipment','Al Argos','Used equipment sales contact','https://www.linkedin.com/in/al-argos-0b59a591',''],
 ['Sunbelt Rentals','JR Lester','Rental and used equipment sales','https://www.linkedin.com/in/jrlester76502',''],
 ['Durante Equipment','Justin Bighouse','Sales leader','https://www.linkedin.com/in/jbighouse',''],
];
const sentInvitations = {
 'Herc Rentals':'2026-11-10: Personalized connection invitation sent to Thomas Benner; Pending.',
 'Cleveland Brothers':'2026-11-10: Personalized connection invitation sent to Calum Mcloughlin; Pending.',
 'EquipmentShare':'2026-11-10: Personalized connection invitation sent to Michael Herrera; Pending.',
};

const rows = raw.map(r => {
 const d=details[r.name]; if(!d) throw new Error(`Missing detail ${r.name}`);
 const c=contacts[r.name]||['','','',''];
 const exportStatus = r.name==='Herc Rentals' || r.name==='Yancey Bros.' ? 'Yes' : 'Unknown';
 const priority = high.has(r.name)?'High':r.n<=25?'Medium':'Low';
 const verifiedDate = r.name==='Sunbelt Rentals' ? new Date('2026-09-09T12:00:00Z') : r.name==='RDO Equipment Co.' ? new Date('2026-01-19T12:00:00Z') : r.name==='Brim Tractor' ? new Date('2026-11-03T12:00:00Z') : null;
 return [r.name,d[0],d[1],d[2],d[3],d[4],c[0],c[1],c[2],c[3],r.signal,r.evidence,verifiedDate,exportStatus,priority,sentInvitations[r.name]?'Invitation pending':'Not contacted',[sentInvitations[r.name],extraNotes[r.name]||'Observed 2026-11-10; listing date and current stock not independently confirmed.'].filter(Boolean).join(' ')];
});

const wb=Workbook.create();
const leads=wb.worksheets.add('50 US leads');
const top=wb.worksheets.add('Top 15');
const draft=wb.worksheets.add('Outreach drafts');
const secondary=wb.worksheets.add('Additional contacts');
const headers=['Company Name','Company Website','Company LinkedIn URL','US City and State','Business Type','Equipment Types Available',"Contact Person's Name",'Contact Job Title','Contact LinkedIn Profile URL','Public Business Email','Evidence of Used Equipment Sales','Evidence Source URL','Date of Latest Verified Activity','International Export Available','Lead Priority','Contact Status','Additional Notes'];
leads.getRange('A1:Q1').values=[headers];
leads.getRange('A2:Q51').values=rows;
leads.getRange('M2:M51').setNumberFormat('yyyy-mm-dd');
leads.showGridLines=false; leads.freezePanes.freezeRows(1); leads.freezePanes.freezeColumns(1);
leads.getRange('A1:Q51').format.font={name:'Arial',size:10};
leads.getRange('A1:Q1').format={fill:'#17324D',font:{name:'Arial',size:10,bold:true,color:'#FFFFFF'},wrapText:true,rowHeight:42};
leads.getRange('A1:Q1').format.verticalAlignment='center';
leads.getRange('A:A').format.columnWidth=29;
leads.getRange('B:C').format.columnWidth=35;
leads.getRange('D:E').format.columnWidth=21;
leads.getRange('F:F').format.columnWidth=46;
leads.getRange('G:H').format.columnWidth=27;
leads.getRange('I:J').format.columnWidth=41;
leads.getRange('K:K').format.columnWidth=55;
leads.getRange('L:L').format.columnWidth=56;
leads.getRange('M:P').format.columnWidth=23;
leads.getRange('Q:Q').format.columnWidth=72;
leads.getRange('A2:Q51').format.rowHeight=22;
leads.tables.add('A1:Q51',true,'USLeads').style='TableStyleMedium2';

top.getRange('A1:E1').values=[['Rank','Company','Primary contact','Why prioritized','Source URL']];
const topRows=raw.filter(x=>high.has(x.name)).map((r,i)=>[i+1,r.name,(contacts[r.name]||[])[0]||'No verified individual profile',r.signal,r.evidence]);
top.getRange('A2:E16').values=topRows;
top.showGridLines=false; top.freezePanes.freezeRows(1);
top.getRange('A1:E16').format.font={name:'Arial',size:10};
top.getRange('A1:E1').format={fill:'#17324D',font:{name:'Arial',size:10,bold:true,color:'#FFFFFF'},rowHeight:28};
top.getRange('A:A').format.columnWidth=8; top.getRange('B:C').format.columnWidth=35; top.getRange('D:D').format.columnWidth=63; top.getRange('E:E').format.columnWidth=70;
top.getRange('A2:E16').format.rowHeight=23;
top.tables.add('A1:E16',true,'TopProspects').style='TableStyleMedium2';

const draftRows=[];
for(const r of raw.filter(x=>high.has(x.name))){
 const c=contacts[r.name]; if(!c || !c[0]) continue;
 const first=c[0].split(' ')[0].replace(/[^A-Za-z]/g,'');
 const equip=details[r.name][4].split(',').slice(0,2).join(' and ');
 const msg=`Hi ${first}, I’m based in Karachi and connect US sellers of used construction equipment with potential buyers in Pakistan. I saw that ${r.name} offers ${equip.toLowerCase()} through its used-equipment or fleet program. Do you have any surplus, retired, or fleet-replacement machines available for direct sale? If so, could you share models, operating hours, photos, locations, and asking prices? I’d also like to know whether you consider international buyer introductions. Thanks for your time.`;
 draftRows.push([r.name,c[0],c[2],msg,sentInvitations[r.name]?'Short invitation note sent; full draft not sent':'Draft only — not sent']);
}
draft.getRange('A1:E1').values=[['Company','Contact','LinkedIn Profile','Personalized LinkedIn Message','Status']];
draft.getRangeByIndexes(1,0,draftRows.length,5).values=draftRows;
draft.showGridLines=false; draft.freezePanes.freezeRows(1);
draft.getRange(`A1:E${draftRows.length+1}`).format.font={name:'Arial',size:10};
draft.getRange('A1:E1').format={fill:'#17324D',font:{name:'Arial',size:10,bold:true,color:'#FFFFFF'},rowHeight:28};
draft.getRange('A:A').format.columnWidth=29; draft.getRange('B:B').format.columnWidth=30; draft.getRange('C:C').format.columnWidth=55; draft.getRange('D:D').format.columnWidth=110; draft.getRange('E:E').format.columnWidth=23;
draft.getRange(`A2:E${draftRows.length+1}`).format.rowHeight=80;
draft.getRange(`D2:D${draftRows.length+1}`).format.wrapText=true;
draft.tables.add(`A1:E${draftRows.length+1}`,true,'DraftMessages').style='TableStyleMedium2';

secondary.getRange('A1:E1').values=[['Company','Additional contact','Role / evidence','LinkedIn Profile','Public business email']];
secondary.getRangeByIndexes(1,0,secondContacts.length,5).values=secondContacts;
secondary.showGridLines=false; secondary.freezePanes.freezeRows(1);
secondary.getRange(`A1:E${secondContacts.length+1}`).format.font={name:'Arial',size:10};
secondary.getRange('A1:E1').format={fill:'#17324D',font:{name:'Arial',size:10,bold:true,color:'#FFFFFF'},rowHeight:28};
secondary.getRange('A:A').format.columnWidth=30; secondary.getRange('B:C').format.columnWidth=38; secondary.getRange('D:D').format.columnWidth=72; secondary.getRange('E:E').format.columnWidth=42;
secondary.tables.add(`A1:E${secondContacts.length+1}`,true,'AdditionalContacts').style='TableStyleMedium2';

wb.recalculate();
const inspect=await wb.inspect({kind:'table',range:'50 US leads!A1:Q5',include:'values',tableMaxRows:5,tableMaxCols:17,maxChars:3500});
console.log(inspect.ndjson);
const errorCheck=await wb.inspect({kind:'match',searchTerm:'#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A|#NUM!|#NULL!|#SPILL!|#CALC!',options:{useRegex:true,maxResults:20},summary:'formula error scan'});
console.log(errorCheck.ndjson);
const out=path.join(root,'outputs','01a1c290-f66c-7c10-9e1e-820f5d45b328');
await fs.mkdir(out,{recursive:true});
for(const sheet of ['50 US leads','Top 15','Outreach drafts','Additional contacts']){
  const range=sheet==='50 US leads'?'A1:F6':sheet==='Top 15'?'A1:E16':sheet==='Outreach drafts'?'A1:D4':'A1:E6';
  const img=await wb.render({sheetName:sheet,range,scale:1,format:'png'});
  await fs.writeFile(path.join(out,`${sheet.replaceAll(' ','-')}.png`),new Uint8Array(await img.arrayBuffer()));
}
const blob=await SpreadsheetFile.exportXlsx(wb);
const final=path.join(out,'usa-heavy-equipment-leads.xlsx');
await blob.save(final);
console.log(JSON.stringify({final,companies:rows.length,primaryContacts:rows.filter(x=>x[6]).length,additionalContacts:secondContacts.length,drafts:draftRows.length}));
