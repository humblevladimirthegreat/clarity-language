# Hands off with a test that fails, so the gate stops the phase: a tab is no word break to `split(" ")`.
. "$SAMPLES/agent.sh"
printf '\n\ndef words(text: str) -> int:\n    return len(text.split(" "))\n' >> textstats/__init__.py
cat > tests/test_words.py <<'END'
import unittest

from textstats import words


class Words(unittest.TestCase):
    def test_counts_words_at_any_space(self):
        self.assertEqual(words("one\ttwo three"), 3)
END
git add textstats tests
git commit -qm "count-words C1: count words"
handoff count-words textstats/__init__.py AGENTS.md
report HANDOFF
