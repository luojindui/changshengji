"""Synthetic fixtures only. Run with python -B scripts/test_review.py."""
import unittest
from review import assess, ROLES, RUBRIC, CHECKS


class ReviewTest(unittest.TestCase):
    def setUp(self):
        self.data = dict(commit='fixture', sha256='test', checks=dict.fromkeys(CHECKS,True),
                         reviews={k:dict(evidence='fixture',scores={}) for k in ROLES},issues=[])
        for key,(owner,limit) in RUBRIC.items():
            self.data['reviews'][owner]['scores'][key] = limit

    def test_threshold(self):
        self.assertEqual(assess(self.data,'test'),(100,[]))
        self.data['reviews']['design']['scores']['趣味性'] = 0
        self.assertEqual(assess(self.data,'test'),(80,[]))
        self.data['reviews']['qa']['scores']['稳定性'] = 4
        self.assertTrue(assess(self.data,'test')[1])

    def test_no_averaging_missing_roles(self):
        del self.data['reviews']['art']
        self.assertIsNone(assess(self.data,'test')[0])

    def test_retest_needs_proof_and_pass(self):
        issue = dict(id='01',priority='P0',passed=False,retest='attempt')
        self.data['issues'].append(issue)
        self.assertTrue(assess(self.data,'test')[1])
        issue.update(priority='P1',passed=True,retest='')
        self.assertTrue(assess(self.data,'test')[1])
        issue.update(retest='proof')
        self.assertFalse(assess(self.data,'test')[1])

    def test_artifact_and_checks(self):
        self.assertTrue(assess(self.data,'other')[1])
        self.data['checks']['独立复测'] = None
        self.assertTrue(assess(self.data,'test')[1])

    def test_invalid_score(self):
        for invalid in (True, None, -1, 11):
            self.data['reviews']['novice']['scores']['操作体验'] = invalid
            self.assertIsNone(assess(self.data,'test')[0])


if __name__ == '__main__':
    unittest.main()
