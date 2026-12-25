"""Exercise the mobile resource sheet navigation without invoking PDM."""
import pathlib
import subprocess
import unittest

ROOT=pathlib.Path(__file__).resolve().parents[1]

class TestSheetNavigation(unittest.TestCase):
    def test_return_to_same_resource_action_panel(self):
        js=(ROOT/'app.js').read_text()
        nav=js[js.index('let sheetHasResource='):js.index("function closeSheets()")]
        script="""
const assert=require('node:assert/strict');
let focusCount=0;
const action={focus(){focusCount++}};
const card={kind:'action-panel',action};
const body={childNodes:[],replaceChildren(...nodes){this.childNodes=nodes},contains(n){return this.childNodes.some(c=>c.action===n)}};
const d={open:false,scrollTop:0,showModal(){this.open=true},close(){this.open=false}};
const title={textContent:''},back={hidden:true},close={classList:{toggle(_,value){this.full=value}},focus(){}};
const els={'resource-sheet':d,'resource-sheet-body':body,'resource-sheet-title':title,'resource-sheet-back':back,'resource-sheet-close':close};
const $=k=>els[k],name=r=>r.name,tr=s=>s,elem=(type,text)=>({type,text}),pbsNode=()=>false;
const hostcard=()=>card,gcard=()=>card,scard=()=>card,document={activeElement:action};
"""+nav+"""
openSheet({name:'demo-node'},'hosts');
assert.equal(title.textContent,'demo-node');assert(back.hidden);assert(close.classList.full);
d.scrollTop=85;sheetResult('status',{ok:true});
assert.equal(title.textContent,'操作結果');assert(!back.hidden);assert(!close.classList.full);
assert.equal(d.scrollTop,0);
backToSheet();
assert.equal(title.textContent,'demo-node');assert.equal(body.childNodes[0],card);assert.equal(d.scrollTop,85);assert(back.hidden);assert.equal(focusCount,1);
sheetResult('history',{});backToSheet();assert.equal(body.childNodes[0],card);
sheetResult('status',{});closeResourceSheet();assert(!d.open);assert(back.hidden);
sheetResult('direct API result',{});assert(d.open);assert(back.hidden);assert(close.classList.full);
closeResourceSheet();
openSheet({name:'another-node'},'hosts');sheetResult('status',{});backToSheet();assert.equal(title.textContent,'another-node');
"""
        subprocess.run(['node','-e',script],check=True)
        html=(ROOT/'index.html').read_text()
        self.assertIn('id="resource-sheet-back"',html)
        self.assertIn("addEventListener('click',backToSheet)",js)

if __name__=='__main__':unittest.main()
