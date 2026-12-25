"""Check the 10-second monitoring refresh policy independently of live PDM."""
import pathlib
import subprocess
import unittest

ROOT=pathlib.Path(__file__).resolve().parents[1]

class TestAutoRefresh(unittest.TestCase):
    def test_monitoring_refresh_gates(self):
        js=(ROOT/'app.js').read_text()
        policy=js[js.index('const AUTO_REFRESH_MS='):js.index('function monitorViewAvailable(')]
        script=policy+"""
const assert=require('node:assert/strict');
const active={visible:true,loggedIn:true,tab:'overview',modal:false,detail:false,editing:false,pending:false};
assert.equal(AUTO_REFRESH_MS,10000);
for(const tab of ['overview','hosts','guests','storage','tasks'])assert(canAutoRefresh({...active,tab}));
assert(!canAutoRefresh({...active,tab:'manage'}));
for(const key of ['visible','loggedIn'])assert(!canAutoRefresh({...active,[key]:false}));
for(const key of ['modal','detail','editing','pending'])assert(!canAutoRefresh({...active,[key]:true}));
"""
        subprocess.run(['node','-e',script],check=True)
        self.assertIn('setInterval(tickAutoRefresh,AUTO_REFRESH_MS)',js)
        self.assertIn('(!automatic||monitorViewAvailable())',js)
        self.assertIn("search.value=guestSearch",js)
        self.assertNotIn("setInterval(()=>{if(!$('console').hidden",js)

if __name__=='__main__':unittest.main()
