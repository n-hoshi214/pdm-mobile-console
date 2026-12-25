"""Test native viewer URL construction without opening a real console."""
import pathlib
import subprocess
import unittest

ROOT = pathlib.Path(__file__).resolve().parents[1]

class TestConsoleUrls(unittest.TestCase):
    def test_console_routes_and_validation(self):
        js=(ROOT/'app.js').read_text(encoding='utf-8')
        function=js[js.index('function makeConsoleUrl('):js.index('function openTerminal(')]
        script=function+"""
const assert=require('node:assert/strict');
const base='https://native.example.invalid:9444/';
const route=(kind,graphical=false)=>new URL(makeConsoleUrl(base,{kind,remote:'demo-pve',node:'demo-node',vmid:101},graphical));
let p=route('pve-node').searchParams;
assert.equal(p.get('console'),'shell');
assert.equal(p.get('cmd'),'login');
assert.equal(p.get('remote-type'),'pve');
p=route('pbs-node').searchParams;
assert.equal(p.get('remote-type'),'pbs');
assert.equal(p.get('node'),'localhost');
p=route('lxc').searchParams;
assert.equal(p.get('console'),'lxc');
assert.equal(p.get('vmid'),'101');
assert.equal(p.get('xtermjs'),'1');
p=route('qemu',true).searchParams;
assert.equal(p.get('console'),'kvm');
assert.equal(p.get('novnc'),'1');
p=route('qemu').searchParams;
assert.equal(p.get('xtermjs'),'1');
assert(!p.has('novnc'));
for(const v of ['http://native.example.invalid/','https://user:pass@native.example.invalid/','https://native.example.invalid/?token=x']){
 assert.throws(()=>makeConsoleUrl(v,{kind:'pve-node',remote:'demo',node:'a'}));
}
assert.throws(()=>makeConsoleUrl(base,{kind:'pve-node',remote:'../evil',node:'a'}));
assert.throws(()=>makeConsoleUrl(base,{kind:'qemu',remote:'demo',node:'a',vmid:'101?token=abc'}));
assert.throws(()=>makeConsoleUrl(base,{kind:'other',remote:'demo',node:'a'}));
"""
        subprocess.run(['node','-e',script],check=True)

if __name__=='__main__':
    unittest.main()
