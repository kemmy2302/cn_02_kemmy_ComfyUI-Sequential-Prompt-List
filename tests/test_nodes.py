import json
import sys
import unittest
from unittest.mock import Mock, patch
from pathlib import Path
from types import SimpleNamespace

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from nodes import (
    OPTSequentialPromptList,
    OPTSequentialPromptListDynamicTail,
    OPTSequentialPromptListString,
    _expand_impact_wildcards,
)


class SequentialPromptListTests(unittest.TestCase):
    class FakeClip:
        def tokenize(self, text):
            return {"text": text}

        def encode_from_tokens_scheduled(self, tokens):
            return [["conditioning", tokens["text"]]]

    def test_enabled_records_keep_order(self):
        state = {"records": [
            {"id": "1", "enabled": True, "prompt": "school"},
            {"id": "2", "enabled": False, "prompt": "skip"},
            {"id": "3", "enabled": True, "prompt": "class"},
        ]}
        result = OPTSequentialPromptList().build(
            self.FakeClip(), json.dumps(state), "character", "quality"
        )
        self.assertEqual(result[0][0], [["conditioning", "character\nschool\nquality"]])
        self.assertEqual(result[0][1], [["conditioning", "character\nclass\nquality"]])

    def test_empty_records_encode_prefix_and_suffix(self):
        result = OPTSequentialPromptList().build(
            self.FakeClip(), '{"records": []}', "character", "quality"
        )
        self.assertEqual(
            result[0][0], [["conditioning", "character\nquality"]]
        )

    def test_string_output_keeps_order_and_joins_all_parts(self):
        state = {"records": [
            {"id": "1", "enabled": True, "prompt": "school"},
            {"id": "2", "enabled": False, "prompt": "skip"},
            {"id": "3", "enabled": True, "prompt": "class"},
        ]}
        result = OPTSequentialPromptListString().build(
            json.dumps(state), "character", "quality"
        )
        self.assertEqual(result[0], [
            "character\nschool\nquality",
            "character\nclass\nquality",
        ])

    def test_string_output_omits_blank_optional_parts(self):
        state = {"records": [{"id": "1", "enabled": True, "prompt": "school"}]}
        result = OPTSequentialPromptListString().build(json.dumps(state))
        self.assertEqual(result[0], ["school"])

    def test_string_output_empty_records_joins_prefix_and_suffix(self):
        result = OPTSequentialPromptListString().build(
            '{"records": []}', "character", "quality"
        )
        self.assertEqual(result[0], ["character\nquality"])

    def test_string_output_empty_records_and_empty_fixed_prompts(self):
        result = OPTSequentialPromptListString().build('{"records": []}')
        self.assertEqual(result[0], [""])

    @patch("nodes._expand_impact_wildcards")
    def test_dynamic_tail_appends_expansions_after_scenarios(self, expand):
        expand.side_effect = lambda text, seed: f"expanded {seed}"
        state = {"records": [
            {"id": "1", "enabled": True, "prompt": "opening"},
            {"id": "2", "enabled": False, "prompt": "skip"},
            {"id": "3", "enabled": True, "prompt": "classroom"},
        ]}
        result = OPTSequentialPromptListDynamicTail().build(
            json.dumps(state),
            "__pose__, __background__",
            3,
            100,
            "increment",
            True,
            "scenario then dynamic",
            "character",
            "quality",
        )
        self.assertEqual(result[0], [
            "character\nopening\nquality",
            "character\nclassroom\nquality",
            "character\nexpanded 100\nquality",
            "character\nexpanded 101\nquality",
            "character\nexpanded 102\nquality",
        ])

    @patch("nodes._expand_impact_wildcards")
    def test_dynamic_only_uses_fixed_seed_when_requested(self, expand):
        expand.return_value = "same expansion"
        result = OPTSequentialPromptListDynamicTail().build(
            '{"records": []}',
            "__pose__",
            2,
            42,
            "fixed",
            False,
            "dynamic only",
        )
        self.assertEqual(result[0], ["same expansion", "same expansion"])
        self.assertEqual([call.args[1] for call in expand.call_args_list], [42, 42])

    @patch("nodes._expand_impact_wildcards")
    def test_duplicate_expansions_are_retried(self, expand):
        expand.side_effect = ["same", "same", "different"]
        result = OPTSequentialPromptListDynamicTail().build(
            '{"records": []}',
            "__pose__",
            2,
            10,
            "increment",
            True,
            "dynamic only",
        )
        self.assertEqual(result[0], ["same", "different"])
        self.assertEqual([call.args[1] for call in expand.call_args_list], [10, 11, 12])

    @patch("nodes.importlib.import_module")
    def test_unresolved_wildcard_refreshes_impact_cache_once(self, import_module):
        fake = SimpleNamespace()
        fake.process = Mock(
            side_effect=["__new/category__", "expanded value"]
        )
        fake.wildcard_load = Mock()
        import_module.return_value = fake

        result = _expand_impact_wildcards("__new/category__", 123)

        self.assertEqual(result, "expanded value")
        fake.wildcard_load.assert_called_once_with()
        self.assertEqual(fake.process.call_count, 2)

    @patch("nodes.importlib.import_module")
    def test_missing_wildcard_raises_clear_error_after_refresh(self, import_module):
        fake = SimpleNamespace()
        fake.process = Mock(return_value="__missing/file__")
        fake.wildcard_load = Mock()
        import_module.return_value = fake

        with self.assertRaisesRegex(RuntimeError, "__missing/file__"):
            _expand_impact_wildcards("__missing/file__", 456)

        fake.wildcard_load.assert_called_once_with()

if __name__ == "__main__":
    unittest.main()
