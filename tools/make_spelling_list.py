#!/usr/bin/env python3
"""Builds src/engine/spelling-data.ts from the English Speller Database (ESDB,
formerly SCOWL) by Kevin Atkinson: https://github.com/en-wl/wordlist

Usage: python3 -I tools/make_spelling_list.py PATH/TO/wordlist/data/scowl-pre.txt PATH/TO/wordlist/Copyright COMMIT > src/engine/spelling-data.ts

The database is read as plain data; none of its code is run.

A word is flagged for a spelling variety only when that variety doesn't accept
it anywhere in the database, for any meaning. So words such as "tire" (tired,
in British English too), "check", "program" (a computer program) and "meter"
are never flagged, because British English uses them for one of their
meanings. The suggestion is the spelling the database pairs with it in the
same entry.
"""

import re
import sys
from collections import defaultdict

MAX_SIZE = 70  # common and fairly common words only; rarer ones add size for little benefit
LEVELS = {'': 0, '.': 1, '=': 2, '?': 3, 'v': 4, '~': 5, 'V': 6, '@': 7, '-': 8, 'x': 9}
ACCEPTED = 6  # 'V': acceptable in that variety
PREFERRED = 2  # '=': the variety's own spelling
TARGETS = ('B', 'Z', 'A')
RARER = 25  # size steps: 35 everyday, 60 uncommon, 70 rare  # British -ise, British Oxford -ize, American

WORD = re.compile(r"^[a-z]+(?:['-][a-z]+)*$")
VARIANT = re.compile(r'^([ABZCD_])([.=?v~V@x-]?)$')


def variants(text):
    """'A Cv DV' -> {'A': 0, 'C': 4, 'D': 6}, or None if this isn't variant info."""
    out = {}
    for token in text.split():
        if token.startswith('{') and token.endswith('}'):
            continue
        m = VARIANT.match(token)
        if not m:
            return None
        out[m.group(1)] = LEVELS[m.group(2)]
    return out or None


def expand(spellings):
    """Applies the database's rules: B implies Z when a group has no Z line."""
    return spellings


def clean(word):
    word = word.strip().replace('†', '')
    word = word.lstrip('-@!').rstrip('*-@~!')
    return word


def parse(path):
    """Yields blocks: lists of (key, spellings, words) where words are (slot, word)."""
    block = []
    with open(path, encoding='utf-8') as f:
        for raw in f:
            line = raw.rstrip('\n')
            if not line.strip():
                if block:
                    yield block
                block = []
                continue
            if line.startswith('#'):
                continue
            line = line.split(' #', 1)[0]
            parts = line.split(': ')
            if len(parts) < 2:
                continue
            size_m = re.match(r'\s*(\d+)', parts[0])
            size = int(size_m.group(1)) if size_m else 99
            spellings = variants(parts[1]) if len(parts) >= 3 else None
            rest = parts[2:] if spellings is not None else parts[1:]
            if spellings is None:
                spellings = {'_': 0}
            lemma_info = rest[0]
            m = re.match(r'^(.*?)(?: <([^>]*)>)?(?: \{([^}]*)\})?(?: \(([^)]*)\))?$', lemma_info)
            lemma = m.group(1) if m else lemma_info
            pos = (m.group(2) or '') + '|' + (m.group(3) or '') if m else ''
            entries = []
            if lemma != '-':
                entries.append((-1, clean(lemma), None))
            if len(rest) > 1:
                text = ': '.join(rest[1:])
                for i, entry in enumerate(split_entries(text)):
                    entry = entry.strip()
                    if entry.startswith('(') and entry.endswith(')'):
                        for option in entry[1:-1].split('|'):
                            option = option.strip()
                            if ': ' in option:
                                info, word = option.split(': ', 1)
                                own = variants(info)
                            else:
                                own, word = None, option
                            entries.append((i, clean(word), own))
                    else:
                        entries.append((i, clean(entry), None))
            block.append((size, pos, parts[1] if spellings != {'_': 0} else '', spellings, entries))
    if block:
        yield block


def split_entries(text):
    out, depth, cur = [], 0, ''
    for ch in text:
        if ch == '(':
            depth += 1
        elif ch == ')':
            depth -= 1
        if ch == ',' and depth == 0:
            out.append(cur)
            cur = ''
        else:
            cur += ch
    if cur.strip():
        out.append(cur)
    return out


def main(data_path, copyright_path):
    # Words each variety accepts, any meaning, with the size of its most common such entry.
    accepted = {t: {} for t in TARGETS}
    common = {}  # each word's most common entry of all
    seen = set()
    slots = []  # (slot key, word, spellings, size)

    for b, block in enumerate(parse(data_path)):
        has_z = any('Z' in s for (_, _, _, s, _) in block)
        counters = defaultdict(int)
        for size, pos, vinfo, spellings, entries in block:
            spellings = dict(spellings)
            if not has_z and 'B' in spellings and 'Z' not in spellings:
                spellings['Z'] = spellings['B']
            k = (pos, vinfo)
            index = counters[k]
            counters[k] += 1
            for i, word, own in entries:
                sp = dict(spellings)
                if own is not None:
                    sp = dict(own)
                    if not has_z and 'B' in sp and 'Z' not in sp:
                        sp['Z'] = sp['B']
                if '_' in sp:  # the same in every variety
                    sp = {t: sp['_'] for t in TARGETS}
                seen.add(word)
                common[word] = min(common.get(word, 99), size)
                for t in TARGETS:
                    if sp.get(t, 99) <= ACCEPTED:
                        accepted[t][word] = min(accepted[t].get(word, 99), size)
                slots.append(((b, pos, index, i), word, sp, size))

    suggestions = {t: defaultdict(set) for t in TARGETS}
    by_slot = defaultdict(list)
    for key, word, sp, size in slots:
        by_slot[key].append((word, sp, size))
    for key, words in by_slot.items():
        for word, sp, size in words:
            if size > MAX_SIZE or not WORD.match(word):
                continue
            for t in TARGETS:
                # A meaning far rarer than the word's everyday one (such as "gray",
                # the scientific unit) doesn't make it acceptable.
                if accepted[t].get(word, 99) <= common[word] + RARER:
                    continue
                # Only flag spellings that are accepted somewhere else.
                if min(sp.values(), default=99) > ACCEPTED:
                    continue
                for other, osp, _ in words:
                    if other != word and osp.get(t, 99) <= PREFERRED and WORD.match(other):
                        suggestions[t][word].add(other)

    rows = {}
    for t_index, t in enumerate(TARGETS):
        for word, options in suggestions[t].items():
            if not options:
                continue
            rows.setdefault(word, ['', '', ''])[t_index] = '/'.join(sorted(options))

    notice = open(copyright_path, encoding='utf-8').read().split('===')[0].strip()
    lines = [f'{w}\t' + '\t'.join(rows[w]) for w in sorted(rows)]
    body = '\n'.join(lines).replace('\\', '\\\\').replace('`', '\\`')
    out = []
    out.append('// Generated by tools/make_spelling_list.py. Do not edit by hand.')
    out.append('//')
    out.append('// Spelling pairs from the English Speller Database (formerly SCOWL),')
    out.append(f'// https://github.com/en-wl/wordlist (commit {sys.argv[3] if len(sys.argv) > 3 else "unknown"}), used under this notice:')
    out.append('//')
    for line in notice.splitlines():
        out.append(('// ' + line).rstrip())
    out.append('')
    out.append('/** One line per word: word, then the suggestion for British (-ise), British (-ize) and American, tab-separated.')
    out.append(' * An empty field means that variety accepts the word. Several suggestions are separated by /. */')
    out.append('export const SPELLING_ROWS = `' + body + '`;')
    sys.stdout.write('\n'.join(out) + '\n')
    print(f'{len(rows)} words', file=sys.stderr)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
