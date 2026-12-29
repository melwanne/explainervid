"""Local handoffs and usage logs. No network, model requests, or rendering."""
import argparse
import csv
from datetime import date
from decimal import Decimal, InvalidOperation
import json
import os
from pathlib import Path
import re
from tempfile import NamedTemporaryFile

ROOT = Path(__file__).resolve().parents[2]
FIELDS = ('date short_id workflow complexity provider model input_tokens output_tokens '
          'cached_input_tokens reported_total_tokens reported_credits full_renders revisions qa_passed notes').split()


def catalog(root):
    data = json.loads((root/'docs/taisho-capabilities.json').read_text(encoding='utf8'))
    for pack in data['characters']['packs']:
        for actor in pack['cast']:
            yield (f"{pack['id']}.{actor}", pack.get('aliases', {}).get(actor, ''),
                   pack['module'], pack.get('standalone', {}).get(actor, pack['factory']),
                   pack['tpose'], pack['portraits'])
    for section, prefix in [('environments','env'), ('props','prop'), ('effects','fx')]:
        for asset in data.get(section, []):
            yield (f"{prefix}.{asset['id']}", asset['tags'], asset['module'], asset['draw'],
                   asset['controls'], asset['preview'])


def identifier(value):
    if not re.fullmatch('[a-z0-9][a-z0-9_-]{0,79}', value):
        raise argparse.ArgumentTypeError('Use lowercase letters, digits, - and _ only')
    return value


def handoff(out, args, assets):
    path = out/'handoffs'/args.kind/(args.id+'.md')
    if path.exists():
        if args.assets:
            raise ValueError('Handoff already exists; edit its asset list directly')
    else:
        missing = set(args.assets) - assets.keys()
        if missing:
            raise ValueError('Unknown catalog IDs: '+', '.join(sorted(missing)))
        path.parent.mkdir(parents=True, exist_ok=True)
        with path.open('x', encoding='utf8') as f:
            print(f'# {args.kind}: {args.id}', file=f)
            if args.kind == 'episode':
                print('Script + storyboard paths and approval: pending\nOpening action / layout / reveal cue: pending', file=f)
                print('Compare last three openings (shot size, viewpoint, movement, reveal). What changes here: pending', file=f)
                print('Reusing:', ', '.join(args.assets) or 'not selected', file=f)
                print('All series: characters, environments, props and visual effects — record new IDs, controls, previews and validation or private/one-off reason: pending', file=f)
            else:
                print('Scope and acceptance tests: pending', file=f)
            print('Budget / provider report: unknown\nLast verified outputs and QA: none\nActive job / log: none\nNext action: plan', file=f)
    print(path)
    note = out/'handoffs/model-provenance.md'
    if args.kind == 'episode' and note.is_file():
        print('Workspace model provenance:', note.read_text(encoding='utf-8-sig').strip())
    audio = out/'handoffs/narration.md'
    if args.kind == 'episode' and audio.is_file():
        print('Workspace narration:', audio.read_text(encoding='utf-8-sig').strip())
    print(path.read_text(encoding='utf-8-sig'))


def log(out, args):
    engine = args.kind == 'engine'
    fields = FIELDS.copy()
    if engine:
        fields[1] = 'engine_id'
    key = fields[1]
    path = out/('engine-usage.csv' if engine else 'shorts-usage.csv')
    rows = {}
    if path.exists():
        with path.open(encoding='utf-8-sig', newline='') as f:
            reader = csv.DictReader(f)
            if reader.fieldnames != fields:
                raise ValueError('Unexpected CSV header; refusing to rewrite')
            for row in reader:
                if None in row or None in row.values() or not row[key] or row[key] in rows:
                    raise ValueError('Malformed or duplicate row; refusing to rewrite')
                rows[row[key]] = row
    row = rows.setdefault(args.id, {key:args.id,'date':date.today().isoformat(),
                                    'workflow':'engine' if engine else 'lean'})
    for item in args.values:
        name, sep, value = item.partition('=')
        if not sep or name not in fields[3:]:
            raise ValueError('Expected field=value: '+item)
        if name in ('provider','model') and row.get(name) and row[name]!=value:
            raise ValueError('Do not merge different providers or models')
        if name=='qa_passed' and value not in ('true','false',''):
            raise ValueError('Use true, false or blank for QA')
        if value and name in fields[6:13]:
            if name=='reported_credits':
                if not Decimal(value).is_finite() or Decimal(value)<0:
                    raise ValueError('Invalid credit amount')
            elif not re.fullmatch('[0-9]+', value):
                raise ValueError('Expected nonnegative whole number: '+name)
        row[name] = value
    if any(row.get(k) for k in fields[6:11]) and not (row.get('provider') and row.get('model')):
        raise ValueError('Provide provider and model with reported figures')
    out.mkdir(parents=True, exist_ok=True)
    with NamedTemporaryFile(mode='w', dir=out, newline='', encoding='utf8', delete=False) as f:
        tmp = Path(f.name)
        writer = csv.DictWriter(f, fieldnames=fields)
        writer.writeheader()
        writer.writerows(rows.values())
    try:
        os.replace(tmp, path)
    finally:
        tmp.unlink(missing_ok=True)
    print(path, args.id, 'credits:', row.get('reported_credits') or 'unknown')


def main(argv=None, root=ROOT):
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest='command', required=True)
    sub.add_parser('find').add_argument('terms', nargs='*')
    for name in ('start','log'):
        cmd = sub.add_parser(name)
        cmd.add_argument('--kind', choices=('episode','engine'), default='episode')
        cmd.add_argument('id', type=identifier)
        if name=='start':
            cmd.add_argument('--assets', nargs='+', default=[])
        else:
            cmd.add_argument('values', nargs='+', help='Absolute totals, not deltas. Provider figures only.')
    args = parser.parse_args(argv)
    if args.command=='log':
        return log(root/'out', args)
    assets = {item[0]: item for item in catalog(root)}
    if args.command=='start':
        return handoff(root/'out', args, assets)
    for name, item in assets.items():
        text = ' '.join(item).casefold()
        if all(term.casefold() in text for term in args.terms):
            print(' | '.join(item) if args.terms else name)


if __name__ == '__main__':
    try:
        main()
    except (ValueError, OSError, InvalidOperation) as exc:
        raise SystemExit(str(exc))