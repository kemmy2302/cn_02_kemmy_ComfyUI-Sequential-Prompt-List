import json
import importlib
import re
import uuid


def _clean(value):
    return str(value or "").strip()


def _join_prompt(*parts):
    return "\n".join(part for part in (_clean(value) for value in parts) if part)


def _parse_json(raw, fallback):
    if isinstance(raw, (dict, list)):
        return raw
    try:
        return json.loads(str(raw or ""))
    except (TypeError, ValueError, json.JSONDecodeError):
        return fallback


def _expand_impact_wildcards(text, seed):
    """Expand text with the installed ComfyUI-Impact-Pack wildcard engine."""
    try:
        wildcards = importlib.import_module("impact.wildcards")
    except (ImportError, ModuleNotFoundError) as error:
        raise RuntimeError(
            "Dynamic Tail requires ComfyUI-Impact-Pack. Install or enable "
            "ComfyUI-Impact-Pack, then restart ComfyUI."
        ) from error
    source = _clean(text)
    expanded = wildcards.process(text=source, seed=int(seed))
    unresolved = re.findall(r"__[\w.\-+/*\\]+?__", expanded)

    # Impact Pack caches the wildcard file list. Files added after ComfyUI
    # started remain literal until that cache is refreshed. Refresh only when
    # an unresolved token is detected so normal executions stay fast.
    if unresolved:
        wildcards.wildcard_load()
        expanded = wildcards.process(text=source, seed=int(seed))
        unresolved = re.findall(r"__[\w.\-+/*\\]+?__", expanded)

    if unresolved:
        names = ", ".join(dict.fromkeys(unresolved))
        raise RuntimeError(
            "Impact Pack could not resolve these wildcard files after a cache "
            f"refresh: {names}. Check the file path and .txt filename."
        )

    return expanded



class OPTSequentialPromptList:
    """Encode one ordered conditioning item per enabled GUI record."""

    RETURN_TYPES = ("CONDITIONING",)
    RETURN_NAMES = ("conditioning",)
    OUTPUT_IS_LIST = (True,)
    FUNCTION = "build"
    CATEGORY = "Ordered Prompt Tools"
    DESCRIPTION = "Encode enabled prompt records from top to bottom with optional prefix and suffix inputs."

    @classmethod
    def INPUT_TYPES(cls):
        default = json.dumps(
            {
                "version": 1,
                "records": [
                    {
                        "id": str(uuid.uuid4()),
                        "enabled": True,
                        "title": "List Item 001",
                        "prompt": "",
                    }
                ],
            },
            ensure_ascii=False,
        )
        return {
            "required": {
                "clip": ("CLIP",),
                "records_json": (
                    "STRING",
                    {"default": default, "multiline": True, "dynamicPrompts": False},
                ),
            },
            "optional": {
                "prefix_prompt": ("STRING", {"forceInput": True}),
                "suffix_prompt": ("STRING", {"forceInput": True}),
            },
        }

    def build(
        self,
        clip,
        records_json,
        prefix_prompt="",
        suffix_prompt="",
    ):
        state = _parse_json(records_json, {})
        records = state.get("records", []) if isinstance(state, dict) else []
        records = [
            record
            for record in records
            if isinstance(record, dict)
            and record.get("enabled", True)
            and _clean(record.get("prompt"))
        ]
        if not records:
            prompt = _join_prompt(prefix_prompt, suffix_prompt)
            tokens = clip.tokenize(prompt)
            return ([clip.encode_from_tokens_scheduled(tokens)],)

        conditionings = []
        for record in records:
            record_prompt = _clean(record.get("prompt"))
            prompt = _join_prompt(prefix_prompt, record_prompt, suffix_prompt)
            tokens = clip.tokenize(prompt)
            conditionings.append(clip.encode_from_tokens_scheduled(tokens))

        return (conditionings,)


class OPTSequentialPromptListString:
    """Build one ordered prompt string per enabled GUI record."""

    RETURN_TYPES = ("STRING",)
    RETURN_NAMES = ("prompt",)
    OUTPUT_IS_LIST = (True,)
    FUNCTION = "build"
    CATEGORY = "Ordered Prompt Tools"
    DESCRIPTION = (
        "Combine optional prefix and suffix inputs with each enabled prompt record, "
        "then emit the completed strings from top to bottom."
    )

    @classmethod
    def INPUT_TYPES(cls):
        default = json.dumps(
            {
                "version": 1,
                "records": [
                    {
                        "id": str(uuid.uuid4()),
                        "enabled": True,
                        "title": "List Item 001",
                        "prompt": "",
                    }
                ],
            },
            ensure_ascii=False,
        )
        return {
            "required": {
                "records_json": (
                    "STRING",
                    {"default": default, "multiline": True, "dynamicPrompts": False},
                ),
            },
            "optional": {
                "prefix_prompt": ("STRING", {"forceInput": True}),
                "suffix_prompt": ("STRING", {"forceInput": True}),
            },
        }

    def build(self, records_json, prefix_prompt="", suffix_prompt=""):
        state = _parse_json(records_json, {})
        records = state.get("records", []) if isinstance(state, dict) else []
        prompts = [
            _join_prompt(prefix_prompt, record.get("prompt"), suffix_prompt)
            for record in records
            if isinstance(record, dict)
            and record.get("enabled", True)
            and _clean(record.get("prompt"))
        ]
        if not prompts:
            prompts = [_join_prompt(prefix_prompt, suffix_prompt)]

        return (prompts,)


class OPTSequentialPromptListDynamicTail:
    """Emit enabled scenarios first, followed by Impact wildcard expansions."""

    RETURN_TYPES = ("STRING",)
    RETURN_NAMES = ("prompt",)
    OUTPUT_IS_LIST = (True,)
    FUNCTION = "build"
    CATEGORY = "Ordered Prompt Tools"
    DESCRIPTION = (
        "Build an ordered STRING list from enabled scenario records, then append "
        "a requested number of ComfyUI-Impact-Pack wildcard expansions."
    )

    @classmethod
    def INPUT_TYPES(cls):
        default = json.dumps(
            {
                "version": 1,
                "records": [
                    {
                        "id": str(uuid.uuid4()),
                        "enabled": True,
                        "title": "List Item 001",
                        "prompt": "",
                    }
                ],
            },
            ensure_ascii=False,
        )
        return {
            "required": {
                "records_json": (
                    "STRING",
                    {"default": default, "multiline": True, "dynamicPrompts": False},
                ),
                "dynamic_prompt_template": (
                    "STRING",
                    {
                        "default": "__pose__,\n__background__",
                        "multiline": True,
                        "dynamicPrompts": False,
                    },
                ),
                "dynamic_count": ("INT", {"default": 4, "min": 0, "max": 999, "step": 1}),
                "dynamic_seed": (
                    "INT",
                    {
                        "default": 0,
                        "min": 0,
                        "max": 0xFFFFFFFFFFFFFFFF,
                        "control_after_generate": True,
                    },
                ),
                "seed_mode": (["increment", "fixed"], {"default": "increment"}),
                "avoid_duplicates": ("BOOLEAN", {"default": True}),
                "run_mode": (
                    ["scenario then dynamic", "scenario only", "dynamic only"],
                    {"default": "scenario then dynamic"},
                ),
            },
            "optional": {
                "prefix_prompt": ("STRING", {"forceInput": True}),
                "suffix_prompt": ("STRING", {"forceInput": True}),
            },
        }

    def build(
        self,
        records_json,
        dynamic_prompt_template,
        dynamic_count,
        dynamic_seed,
        seed_mode,
        avoid_duplicates,
        run_mode,
        prefix_prompt="",
        suffix_prompt="",
    ):
        state = _parse_json(records_json, {})
        records = state.get("records", []) if isinstance(state, dict) else []
        prompts = []

        if run_mode in ("scenario then dynamic", "scenario only"):
            prompts.extend(
                _join_prompt(prefix_prompt, record.get("prompt"), suffix_prompt)
                for record in records
                if isinstance(record, dict)
                and record.get("enabled", True)
                and _clean(record.get("prompt"))
            )

        if run_mode in ("scenario then dynamic", "dynamic only"):
            template = _clean(dynamic_prompt_template)
            requested = max(0, int(dynamic_count))
            seen = set()
            dynamic_prompts = []
            next_increment = 0
            max_attempts = max(requested * 20, requested, 1)
            attempts = 0

            while template and len(dynamic_prompts) < requested and attempts < max_attempts:
                seed = int(dynamic_seed)
                if seed_mode == "increment" or avoid_duplicates:
                    seed += next_increment
                expanded = _clean(_expand_impact_wildcards(template, seed))
                next_increment += 1
                attempts += 1

                if avoid_duplicates and expanded in seen:
                    continue
                seen.add(expanded)
                dynamic_prompts.append(
                    _join_prompt(prefix_prompt, expanded, suffix_prompt)
                )

            prompts.extend(dynamic_prompts)

        if not prompts:
            prompts = [_join_prompt(prefix_prompt, suffix_prompt)]

        return (prompts,)


NODE_CLASS_MAPPINGS = {
    "OPTSequentialPromptList": OPTSequentialPromptList,
    "OPTSequentialPromptListString": OPTSequentialPromptListString,
    "OPTSequentialPromptListDynamicTail": OPTSequentialPromptListDynamicTail,
}

NODE_DISPLAY_NAME_MAPPINGS = {
    "OPTSequentialPromptList": "cn_02_kemmy_Sequential Prompt List",
    "OPTSequentialPromptListString": "cn_02_kemmy_Sequential Prompt List (String)",
    "OPTSequentialPromptListDynamicTail": "cn_02_kemmy_Sequential Prompt List + Dynamic Tail",
}
