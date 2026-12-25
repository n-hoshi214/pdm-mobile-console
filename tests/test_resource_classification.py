"""PVE host counts must never include PBS servers or virtual guests."""
import pathlib
import subprocess
import unittest

ROOT=pathlib.Path(__file__).resolve().parents[1]

class TestResourceClassification(unittest.TestCase):
    def test_overview_hosts_and_storage(self):
        js=(ROOT/'app.js').read_text()
        classifiers=js[js.index('const kind='):js.index('function heading(')]
        renderer=js[js.index('function render(){'):js.index('function initializeTheme()')]
        script=classifiers+"""
const assert=require('node:assert/strict');
const pve={type:'pve-node',node:'demo-node',status:'online'};
const pbs={type:'pbs-node',node:'localhost',remote:'backup-server',status:'online'};
const pdm={type:'pve-lxc',vmid:106,name:'demo-pdm',status:'running'};
const pbsVM={type:'pve-qemu',vmid:105,name:'demo-pbs-vm',status:'running'};
const datastore={type:'pbs-datastore',name:'demo-datastore'};
const all=()=>[pve,pbs,pdm,pbsVM,datastore];
assert.deepEqual(all().filter(host),[pve]);
assert.deepEqual(all().filter(pbsNode),[pbs]);
assert.deepEqual(all().filter(guest),[pdm,pbsVM]);
assert.deepEqual(all().filter(store),[datastore]);
assert(host({type:'node',remote:'demo-pve'}));
assert(!host({type:'node',remote:'pbs'}));
assert(pbsNode({type:'node',remote:'pbs'}));
let tab='overview',calls=[],quick,remoteStatus=[],groups=[],tasks=[];
const view={replaceChildren(){calls=[]}},document={body:{dataset:{}}};
const $=()=>({}),tr=s=>s,elem=()=>({}),section=s=>s,add=()=>{},remoteTable=()=>{},taskTable=()=>{},updateConnectionText=()=>{};
const stats=(label,value,note)=>calls.push({label,value,note});
const resourceTable=(rows,type)=>calls.push({rows,type});
const fillQuick=(rows,type)=>quick={rows,type};
"""+renderer+"""
render();
assert.equal(calls.find(c=>c.label==='仮想化ホスト').value,1);
assert.equal(calls.find(c=>c.label==='VM / LXC').value,2);
assert.deepEqual(calls.find(c=>c.type==='hosts').rows,[pve]);
assert.deepEqual(quick.rows,[pve]);
tab='hosts';render();assert.deepEqual(calls.find(c=>c.type==='hosts').rows,[pve]);assert.deepEqual(quick.rows,[pve]);
tab='storage';render();assert.deepEqual(calls.find(c=>c.type==='hosts').rows,[pbs]);assert.deepEqual(calls.find(c=>c.type==='storage').rows,[datastore]);assert.deepEqual(quick.rows,[pbs,datastore]);
"""
        subprocess.run(['node','-e',script],check=True)

if __name__=='__main__':unittest.main()
