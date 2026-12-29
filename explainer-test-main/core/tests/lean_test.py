import csv
import io
import shutil
import sys
import unittest
from contextlib import redirect_stdout, redirect_stderr
from pathlib import Path
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT/'core/scripts'))
import lean


class LeanTest(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        (self.root/'docs').mkdir()
        shutil.copy(ROOT/'docs/taisho-capabilities.json', self.root/'docs')

    def cli(self,*args):
        with redirect_stdout(io.StringIO()) as output, redirect_stderr(io.StringIO()):
            lean.main(args,self.root)
        return output.getvalue()

    def rows(self,name):
        with (self.root/'out'/name).open(encoding='utf8',newline='') as stream:
            return list(csv.DictReader(stream))

    def test_catalog_and_resume(self):
        self.assertIn('env.ironGate',self.cli('find','FORTRESS','breach'))
        self.assertIn('emerald.sovereign',self.cli('find','spectral','king'))
        self.assertIn('lotr.aragorn',self.cli('find'))
        self.assertIn('drawSauronArmored',self.cli('find','lotr.sauron'))
        first = self.cli('start','demo','--assets','emerald.sentinel','env.harbor')
        self.assertIn('Compare last three openings',first)
        path=self.root/'out/handoffs/episode/demo.md'
        path.write_text('approved',encoding='utf-8-sig')
        resumed = self.cli('start','demo')
        self.assertIn('approved',resumed)
        self.assertNotIn('\ufeff',resumed)
        self.cli('start','--kind','engine','demo')
        self.assertEqual('approved',path.read_text(encoding='utf-8-sig'))
        with self.assertRaises(ValueError): self.cli('start','other','--assets','env.absent')
        with self.assertRaises(SystemExit): self.cli('start','../bad')

    def test_local_model_note_on_start_and_resume(self):
        note = self.root/'out/handoffs/model-provenance.md'
        note.parent.mkdir(parents=True)
        note.write_text('Supplied cast', encoding='utf-8-sig')
        self.assertIn('Supplied cast', self.cli('start','demo'))
        episode = note.parent/'episode/demo.md'
        original = episode.read_bytes()
        self.assertNotIn(b'Supplied cast', original)
        note.write_text('Updated cast', encoding='utf8')
        self.assertIn('Updated cast', self.cli('start','demo'))
        self.assertEqual(original, episode.read_bytes())
        self.assertNotIn('Updated cast', self.cli('start','--kind','engine','demo'))

    def test_cross_series_assets(self):
        self.assertIn('prop.lantern',self.cli('find','HANDHELD','lamp'))
        self.assertIn('fx.lightShaft',self.cli('find','beam','ray'))
        ids = ['emerald.sentinel','env.harbor','prop.lantern','fx.lightShaft']
        note = self.cli('start','harbor-watch','--assets',*ids)
        self.assertIn(', '.join(ids),note)
        self.assertIn('props and visual effects',note)
        self.assertEqual(note,self.cli('start','harbor-watch'))
        with self.assertRaises(ValueError): self.cli('start','other','--assets','prop.absent')

    def test_audio_preference(self):
        note = self.root/'out/handoffs/narration.md'
        note.parent.mkdir(parents=True)
        note.write_text('Use chosen narrator', encoding='utf8')
        for _ in range(2):
            self.assertIn('Use chosen narrator', self.cli('start','demo'))
        self.assertNotIn('Use chosen narrator', self.cli('start','--kind','engine','demo'))

    def test_logs(self):
        self.cli('log','demo','revisions=1','notes=first, only')
        self.cli('log','--kind','engine','demo','revisions=4')
        self.cli('log','demo','revisions=2')
        row,=self.rows('shorts-usage.csv')
        self.assertEqual((row['reported_credits'],row['notes'],row['revisions']),('','first, only','2'))
        self.assertEqual(self.rows('engine-usage.csv')[0]['revisions'],'4')
        with self.assertRaises(ValueError): self.cli('log','demo','reported_credits=12')
        self.cli('log','demo','provider=test','model=sample','reported_credits=0.2')
        with self.assertRaises(ValueError): self.cli('log','demo','model=other')
        with self.assertRaises(ValueError): self.cli('log','demo','reported_credits=NaN')
        with self.assertRaises(ValueError): self.cli('log','demo','revisions=-3')
        self.assertEqual(self.rows('shorts-usage.csv')[0]['reported_credits'],'0.2')

    def test_bad_header_is_preserved(self):
        path=self.root/'out/shorts-usage.csv'
        path.parent.mkdir()
        path.write_bytes(b'bad-header')
        with self.assertRaises(ValueError): self.cli('log','demo','revisions=1')
        self.assertEqual(path.read_bytes(),b'bad-header')


if __name__=='__main__':
    unittest.main()