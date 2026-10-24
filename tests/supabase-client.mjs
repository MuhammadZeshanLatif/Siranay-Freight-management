import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
process.env.NEXT_PUBLIC_SUPABASE_URL='https://test.supabase.co';
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY='test-public-key';
// Swap the real Supabase client for a stub that records inserts.
const source=(await readFile(new URL('../lib/supabase.js',import.meta.url),'utf8'))
  .replace("import { createClient } from '@supabase/supabase-js';","const createClient=()=>({from:(table)=>({insert:async(row)=>{globalThis.__last={table,row};return {error:globalThis.__fail||null};}})});");
const api=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
const NativeFormData=global.FormData;
global.FormData=class{constructor(form){return form}};
const carrier=new NativeFormData();for(const [k,v] of [['Full Name','Test Carrier'],['Company Name','Test LLC'],['Phone Number','555-1234'],['Email Address','test@example.com'],['Type of Operation','Small Fleet'],['Equipment','Dry Van'],['Equipment','Reefer'],['Preferred Lanes / Regions','Midwest'],['Needs','Dispatch support'],['Contact consent','Agreed']])carrier.append(k,v);
await api.submitCarrier(carrier);assert.equal(__last.table,'carrier_inquiries');assert.deepEqual(__last.row.equipment,['Dry Van','Reefer']);assert.equal(__last.row.consent,true);assert.equal(__last.row.full_name,'Test Carrier');assert.equal('status' in __last.row,false);
const contact=new NativeFormData();for(const [k,v] of [['Name','Test Contact'],['Email','contact@example.com'],['Subject','Hello'],['Message','Contact request']])contact.append(k,v);
await api.submitContact(contact);assert.equal(__last.table,'contact_messages');assert.equal(__last.row.phone,null);assert.equal(__last.row.message,'Contact request');
globalThis.__fail={message:'Denied by policy'};const quiet=console.error;console.error=()=>{};await assert.rejects(()=>api.submitContact(contact),/Could not send your details/);console.error=quiet;
global.FormData=NativeFormData;console.log('PASS: carrier/contact payload mapping, multiple equipment, consent, no status from public forms, and error handling.');
