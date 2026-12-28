# Builds the story in one phase. Meanwhile someone commits on the main branch at the same place of the same file.
. "$SAMPLES/agent.sh"
printf '\n\ndef longest(text: str) -> str:\n    return max(text.split(), key=len)\n' >> textstats/__init__.py
cat > tests/test_longest.py <<'END'
import unittest

from textstats import longest


class Longest(unittest.TestCase):
    def test_finds_the_longest_word(self):
        self.assertEqual(longest("a longer word"), "longer")
END
{ git show main:textstats/__init__.py; printf '\n\ndef letters(text: str) -> int:\n    return sum(c.isalpha() for c in text)\n'; } | on_main textstats/__init__.py "Count letters"
git add textstats tests
git commit -qm "longest-word C1: find the longest word"
report DONE
