import 'dotenv/config';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {newSession,SESSION_COOKIE} from './fixture-session.mjs';
import {sqlite} from './local-database.mjs';
import {groupKeywordEntries,readKeywordInput,KEYWORD_FUNCTION_WORDS} from '../lib/keywords.mjs';
import {missingForVerified,isPublishing} from '../lib/paper-requirements.ts';
import {importInput} from '../lib/record-validation.ts';
// Verified papers must be complete; keywords hold at most two meaningful words. Run against a local server: PORT=3410.
const base='http://localhost:'+(process.env.PORT||3000),marker=randomUUID(),users=[],papers=[];
async function check(name,run){await run();console.log('PASS: '+name);}
const join=list=>list.join(' · ');
try{
 await check('Keyword grouping follows the documented examples',()=>{
  assert.equal(join(groupKeywordEntries(['machine learning'])),'machine learning');
  assert.equal(join(groupKeywordEntries(['quality of life'])),'quality of life');
  assert.equal(join(groupKeywordEntries(['machine learning student engagement'])),'machine learning · student engagement');
  assert.equal(join(groupKeywordEntries(['education, quality of life'])),'education · quality of life');
  assert.equal(join(groupKeywordEntries(['the','of the','  ','Education','education'])),'Education');
  for(const word of ['of','the','and','in','for'])assert.ok(KEYWORD_FUNCTION_WORDS.has(word));
 });
 await check('Typing starts a new entry at the third meaningful word; commas commit at once',()=>{
  assert.deepEqual(readKeywordInput('machine learning'),{commit:[],rest:'machine learning'});
  assert.deepEqual(readKeywordInput('machine learning st'),{commit:['machine learning'],rest:'st'});
  assert.deepEqual(readKeywordInput('quality of l'),{commit:[],rest:'quality of l'});
  assert.deepEqual(readKeywordInput('education,'),{commit:['education'],rest:''});
  assert.deepEqual(readKeywordInput('machine learning student engagement'),{commit:['machine learning'],rest:'student engagement'});
 });
 await check('Required details: empty and whitespace-only values are missing; publishing means new or promoted',()=>{
  assert.deepEqual(missingForVerified({title:' ',authors:[],program_id:0,year:2024,abstract:'\n  '}),['title','authors','program_id','abstract']);
  assert.deepEqual(missingForVerified({title:'A',authors:'x | y',program_id:1,year:2024,abstract:'Text'}),[]);
  assert.equal(isPublishing('verified',undefined),true);assert.equal(isPublishing('verified','pending'),true);
  assert.equal(isPublishing('verified','verified'),false);assert.equal(isPublishing('pending',undefined),false);
 });
 const program=sqlite.prepare('SELECT id,slug,name,major FROM programs LIMIT 1').get();
 await check('Import rows marked verified without an abstract are skipped with a clear message',()=>{
  const row={row:2,values:{title:'Import '+marker,authors:'Ana | Cruz',program:program.slug,year:'2024',abstract:' ',keywords:'',status:'verified'}};
  assert.throws(()=>importInput(row,[program]),/required details before publishing as verified: Abstract/);
  assert.equal(importInput({...row,values:{...row.values,status:'pending'}},[program]).status,'pending');
 });
 const admin=randomUUID();users.push(admin);
 sqlite.prepare('INSERT INTO users(id,email,name,role,password_hash,password_salt,created_at) VALUES(?,?,?,?,?,?,?)').run(admin,'admin-'+marker+'@slsu.edu.ph','Publish verifier','admin','','',Math.floor(Date.now()/1000));
 sqlite.prepare('UPDATE users SET google_sub=? WHERE id=?').run(admin,admin);
 const cookie=SESSION_COOKIE+'='+await newSession(admin);
 const send=(method,path,body)=>fetch(base+path,{method,headers:{Cookie:cookie,Origin:base,'Content-Type':'application/json'},body:JSON.stringify(body)});
 const paper={title:'Publish check '+marker,authors:[{given:'Ana',family:'Cruz'}],program_id:program.id,year:2024,keywords:['machine learning student engagement','education'],abstract:'   ',status:'verified'};
 const stored=id=>sqlite.prepare('SELECT status,abstract,keywords FROM research_papers WHERE id=?').get(id);
 let id;
 await check('Server blocks a new verified paper with a whitespace-only abstract',async()=>{
  const response=await send('POST','/api/papers',paper);assert.equal(response.status,422);
  assert.deepEqual(await response.json(),{error:'Complete the required details before publishing',type:'incomplete_paper',missing:['abstract'],labels:['Abstract']});
  assert.equal(sqlite.prepare('SELECT COUNT(*) n FROM research_papers WHERE title=?').get(paper.title).n,0);
 });
 await check('Saving as pending keeps the draft private and groups keywords',async()=>{
  const response=await send('POST','/api/papers',{...paper,status:'pending'});assert.equal(response.status,201);
  id=(await response.json()).id;papers.push(id);
  const row=stored(id);assert.equal(row.status,'pending');assert.deepEqual(JSON.parse(row.keywords),['machine learning','student engagement','education']);
  const pub=await(await fetch(base+'/api/papers?q='+encodeURIComponent(marker))).json();assert.equal(pub.papers.length,0);
 });
 await check('Promoting the same pending record is blocked until complete, then publishes it',async()=>{
  let response=await send('PUT','/api/papers/'+id,{...paper,keywords:['machine learning','student engagement','education']});assert.equal(response.status,422);
  assert.equal(stored(id).status,'pending');
  response=await send('PUT','/api/papers/'+id,{...paper,abstract:'A complete abstract.',keywords:['machine learning','student engagement','education']});assert.equal(response.status,200);
  assert.equal((await response.json()).id,id);assert.equal(stored(id).status,'verified');
  assert.equal(sqlite.prepare('SELECT COUNT(*) n FROM research_papers WHERE title=?').get(paper.title).n,1);
 });
 await check('Stored keywords stay as they are unless edited; new entries are grouped',async()=>{
  const legacy='quality of life among senior high school students';
  sqlite.prepare('UPDATE research_papers SET keywords=? WHERE id=?').run(JSON.stringify([legacy]),id);
  const response=await send('PUT','/api/papers/'+id,{...paper,abstract:'A complete abstract.',keywords:[legacy,'digital literacy rural schools']});assert.equal(response.status,200);
  assert.deepEqual(JSON.parse(stored(id).keywords),[legacy,'digital literacy','rural schools']);
 });
 await check('Editing an already verified record is not a new publication',async()=>{
  sqlite.prepare("UPDATE research_papers SET abstract=NULL WHERE id=?").run(id);
  const response=await send('PUT','/api/papers/'+id,{...paper,title:paper.title,keywords:[]});assert.equal(response.status,200);
  assert.equal(stored(id).status,'verified');
 });
}finally{
 for(const id of papers){sqlite.prepare('DELETE FROM research_paper_authors WHERE paper_id=?').run(id);sqlite.prepare('DELETE FROM research_papers WHERE id=?').run(id);}
 for(const user of users){sqlite.prepare('DELETE FROM sessions WHERE user_id=?').run(user);try{sqlite.prepare('DELETE FROM institutional_accounts WHERE user_id=?').run(user);}catch{}sqlite.prepare('DELETE FROM users WHERE id=?').run(user);}
}
