import unittest

from textstats import lines


class Lines(unittest.TestCase):
    def test_counts_lines(self):
        self.assertEqual(lines("a\nb"), 2)
