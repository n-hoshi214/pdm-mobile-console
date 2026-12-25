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
const local1={type:'pve-storage',storage:'local',node:'demo-node',remote:'demo-pve',shared:false};
const local2={...local1,node:'demo-node-2'};
const shared1={type:'pve-storage',storage:'backup',node:'demo-node',remote:'demo-pve',shared:true};
const shared2={...shared1,node:'demo-node-2'};
const sharedElsewhere={...shared1,remote:'other-pve'};
const all=()=>[pve,pbs,pdm,pbsVM,datastore,local1,local2,shared1,shared2,sharedElsewhere];
assert.deepEqual(all().filter(host),[pve]);
assert.deepEqual(all().filter(pbsNode),[pbs]);
assert.deepEqual(all().filter(guest),[pdm,pbsVM]);
assert.deepEqual(all().filter(store),[datastore,local1,local2,shared1,shared2,sharedElsewhere]);
assert.equal(pveStorageCount(all()),4);
const grouped=groupStorage(all());
assert.equal(grouped.length,4);
assert.deepEqual(grouped.slice(0,2),[local1,local2]);
assert.deepEqual(grouped[2].storageNodes,[shared1,shared2]);
assert.deepEqual(grouped[3].storageNodes,[sharedElsewhere]);
assert.equal(grouped[2].node,undefined);
const capacities=groupStorage([{...shared1,status:'offline',disk:10,maxdisk:100},{...shared2,status:'available',disk:20,maxdisk:100}]);
assert.equal(capacities.length,1);assert.equal(capacities[0].status,'mixed');
assert.equal(capacities[0].disk,20);assert.equal(capacities[0].maxdisk,100);
assert.equal(capacities[0].capacityNode,shared2.node);
assert.equal(name(local1),'local');assert.equal(name(datastore),'demo-datastore');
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
assert.equal(calls.find(c=>c.label==='PVEストレージ').value,4);
assert.equal(calls.find(c=>c.label==='PBSデータストア').value,1);
assert.deepEqual(calls.find(c=>c.type==='hosts').rows,[pve]);
assert.deepEqual(quick.rows,[pve]);
tab='hosts';render();assert.deepEqual(calls.find(c=>c.type==='hosts').rows,[pve]);assert.deepEqual(quick.rows,[pve]);
tab='storage';render();assert.deepEqual(calls.find(c=>c.type==='hosts').rows,[pbs]);assert.deepEqual(calls.filter(c=>c.type==='storage').map(c=>c.rows),[grouped,[datastore]]);assert.deepEqual(quick.rows,[pbs,datastore,...grouped]);
"""
        subprocess.run(['node','-e',script],check=True)

if __name__=='__main__':unittest.main()
