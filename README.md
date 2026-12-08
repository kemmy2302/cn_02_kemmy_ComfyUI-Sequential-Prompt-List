# cn_02_kemmy_ComfyUI-Sequential-Prompt-List

Create an ordered list of prompts and process every enabled item from top to bottom with a single ComfyUI queue action.

This is useful for story sequences, scenario lists, expression variations, pose collections, camera-angle tests, or any job where each list item should produce a separate result while sharing the same character and quality prompts.

The package includes two nodes: one outputs ready-to-use `CONDITIONING`, and the other outputs ordered `STRING` values for LLMs or other text-processing workflows. Both nodes share the same editor and saved-list format.

The nodes have no Python package dependencies.

> Screenshot placeholder: both Sequential Prompt List node variants side by side.

## What it does

- Displays one title and multiline prompt editor per list item.
- Adds, deletes, duplicates, enables, disables, and reorders list items.
- Enables or disables every list item at once.
- Keeps normal line breaks inside one item; a line break does not create a new record.
- Combines an optional fixed prefix, the current list item, and an optional fixed suffix.
- Processes enabled, non-empty items from top to bottom.
- Loads and saves named prompt-list JSON files from the node UI.
- Provides separate `CONDITIONING` and `STRING` output variants.

## Installation

### Git

Open a terminal in `ComfyUI/custom_nodes` and run:

```bash
git clone https://github.com/kemmy2302/cn_02_kemmy_ComfyUI-Sequential-Prompt-List.git
```

Restart ComfyUI after cloning.

### ZIP

1. Download this repository with **Code > Download ZIP**.
2. Extract it into `ComfyUI/custom_nodes`.
3. Make sure the final path is similar to:

   ```text
   ComfyUI/custom_nodes/cn_02_kemmy_ComfyUI-Sequential-Prompt-List/__init__.py
   ```

4. Restart ComfyUI.

## Finding the nodes

In ComfyUI, open the `Ordered Prompt Tools` category.

| Node | Output | Choose this when... |
|---|---|---|
| `cn_02_kemmy_Sequential Prompt List` | ordered `CONDITIONING` | you want to connect directly to KSampler or another conditioning input |
| `cn_02_kemmy_Sequential Prompt List (String)` | ordered `STRING` | you want each completed prompt to pass through Ollama, another LLM, a text node, or standard CLIP Text Encode |
| `cn_02_kemmy_Sequential Prompt List + Dynamic Tail` | ordered `STRING` | you want enabled scenarios first, followed by a chosen number of Impact Pack wildcard combinations |

Existing workflows created with the original `CONDITIONING` node remain compatible.

If the nodes do not appear, restart the ComfyUI backend, not only the browser page. After restarting, refresh the browser with `Ctrl+F5`.

## Core concept

For each enabled list item, the node builds:

```text
prefix_prompt
current list item's prompt
suffix_prompt
```

Given this setup:

```text
prefix_prompt: 1girl, Alice, long blonde hair

List Item 001: walking to school, morning
List Item 002: sitting in a classroom, studying
List Item 003: sleeping with her head on a desk

suffix_prompt: anime illustration, soft daylight, high quality
```

one queue action processes these completed prompts in order:

```text
1girl, Alice, long blonde hair
walking to school, morning
anime illustration, soft daylight, high quality

1girl, Alice, long blonde hair
sitting in a classroom, studying
anime illustration, soft daylight, high quality

1girl, Alice, long blonde hair
sleeping with her head on a desk
anime illustration, soft daylight, high quality
```

Each block above is one output item, not one combined prompt.

## Quick start: CONDITIONING version

Use `cn_02_kemmy_Sequential Prompt List` when you do not need an LLM or another text processor between the list and image generation.

1. Add the node to the workflow.
2. Connect your model's final `CLIP` output to `clip`.
3. Click **+ Add List Item** to create records.
4. Enter one image's variable prompt in each record.
5. Optionally connect fixed `STRING` nodes to `prefix_prompt` and `suffix_prompt`.
6. Connect `conditioning` to KSampler's positive input.
7. Queue the workflow once.

```text
CLIP ---------------------------> Sequential Prompt List (clip)
Character STRING --------------> Sequential Prompt List (prefix_prompt)
Style / quality STRING --------> Sequential Prompt List (suffix_prompt)
Sequential Prompt List --------> KSampler (positive)
```

The node performs CLIP text encoding internally for every enabled list item.

> Screenshot placeholder: basic CONDITIONING workflow connection.

## Quick start: STRING version

Use `cn_02_kemmy_Sequential Prompt List (String)` when the complete prompt must be processed before CLIP encoding.

1. Add the String node.
2. Connect fixed character or reusable prompts to `prefix_prompt`.
3. Connect fixed style or quality prompts to `suffix_prompt`.
4. Enter the changing scene or instruction in each list item.
5. Connect `prompt` to an Ollama/LLM node or directly to `CLIP Text Encode.text`.
6. Connect the resulting conditioning to the image-generation workflow.
7. Queue once.

Direct CLIP example:

```text
Character STRING -----> Sequential Prompt List (String) <----- Style STRING
                               |
                               v
                        CLIP Text Encode
                               |
                               v
                            KSampler
```

Ollama/LLM example:

```text
Prompt Library (character/items) ---> prefix_prompt
Prompt Library (style/quality) -----> suffix_prompt
                                      |
                                      v
                         Sequential Prompt List (String)
                                      |
                                      v
                              Ollama / other LLM
                                      |
                                      v
                               CLIP Text Encode
                                      |
                                      v
                                   KSampler
```

Because the String node emits a ComfyUI list, compatible downstream nodes are mapped over the values in order. In the Ollama example, the LLM receives the character, current scene, and style together for every item, so it can produce a coherent final prompt before CLIP encoding.

## Scenario list followed by dynamic prompts

`cn_02_kemmy_Sequential Prompt List + Dynamic Tail` preserves the normal list editor and appends wildcard-expanded prompts after the enabled records. It uses the wildcard engine provided by [ComfyUI-Impact-Pack](https://github.com/ltdrdata/ComfyUI-Impact-Pack), so this third node requires Impact Pack to be installed and enabled.

Example template:

```text
__pose__,
__background__,
__camera_angle__,
__expression__,
__lighting__
```

If two scenario records are enabled and `dynamic_count` is `3`, the output order is:

```text
prefix + scenario 1 + suffix
prefix + scenario 2 + suffix
prefix + wildcard expansion 1 + suffix
prefix + wildcard expansion 2 + suffix
prefix + wildcard expansion 3 + suffix
```

Controls:

- `dynamic_count`: number of wildcard prompts appended to the list.
- `dynamic_seed`: base seed used by Impact Pack.
- `seed_mode`: `increment` uses `seed`, `seed + 1`, ...; `fixed` reuses the same seed.
- `avoid_duplicates`: retries with subsequent seeds when an expansion repeats.
- `run_mode`: choose `scenario then dynamic`, `scenario only`, or `dynamic only`.

Supported syntax is the syntax supported by the installed Impact Pack version, including `__wildcard__`, multiple wildcard references, nested wildcards, and inline choices such as `{red|blue|black}`.

To run an existing wildcard file in line order, click **Choose wildcard folder**, select the root folder on your computer, choose a TXT file from the dropdown, then click **Append lines**. The dropdown includes subfolders. Each non-empty, non-comment UTF-8 line becomes an enabled record in file order. Blank lines and lines beginning with `#` are skipped. Lines are imported as literal prompt text.

Open the **Wildcard TXT** section to find these controls. On the Dynamic Tail node, use `scenario only` to run the imported list by itself. Import appends to the current list. Use **Save** to keep the updated JSON. If using ComfyUI from another computer, choose a folder accessible to the browser on that computer.

Choose **English** or **日本語** at the top of the editor. The browser remembers your choice. It changes editor labels, port labels, and the Dynamic Tail settings and choices.

Under **Prompt list files**, use **New file** to start with an empty list. Enter a filename, add or import items, and click **Save** to create the JSON. Checked **Prompt items** run from top to bottom. In the Dynamic Tail variant, open **Run settings** to change what runs and how wildcards are sampled.

> Screenshot placeholder: STRING version connected between two Prompt Library nodes and Ollama.

## Editing list items

Each record contains:

- an enable checkbox;
- an automatically displayed list number such as `#001`;
- an editable title;
- a multiline prompt field;
- up, down, duplicate, and delete buttons.

Use **Enable all** to check every record, or **Disable all** to clear every record's checkbox. These actions do not delete or change the prompt text.

The title is for your organization and is not included in the generated prompt. Only the multiline prompt field is sent downstream.

A multiline record remains one record. For example:

```text
walking through the school gate
carrying a shoulder bag
morning sunlight
```

produces one image prompt, not three prompts.

Disable a record when you want to keep it in the list but skip it temporarily. Empty records are also skipped. If no enabled, non-empty records remain, the node produces one item containing only `prefix_prompt` and `suffix_prompt` instead of raising an error.

## Prefix and suffix inputs

Both inputs accept standard ComfyUI `STRING` connections.

Useful sources include:

- `cn_01_kemmy_Prompt Library Selector`;
- ComfyUI's standard multiline text node;
- another compatible custom text node.

Both inputs are optional. If an input is not connected, that part is omitted. There are no hidden fallback text fields inside the node.

Typical usage:

- `prefix_prompt`: characters, outfits, items, poses, fixed concepts;
- list records: scenes, actions, expressions, camera variations;
- `suffix_prompt`: style, lighting, quality, fixed finishing instructions.

## Saving and loading lists

The file selector at the top lists every saved prompt-list JSON file. Use **Refresh** after adding a file outside ComfyUI.

- Select a saved file, then click **Load** to replace the current records with its contents.
- **Save** writes the current records to the filename shown in the text field.
- The active filename is stored in the workflow and no longer resets to a default filename when the node UI is rebuilt.
- Unicode filenames, including Japanese names, are supported.
- If `.json` is omitted, it is added automatically.
- Directory components and unsupported filename characters are rejected for safety.

Saved list files can be used by both node variants.

> Screenshot placeholder: filename field with Load and Save buttons.

## Data storage and backup

Saved lists are stored outside the plugin directory:

```text
ComfyUI/user/ordered_prompt_tools/lists/
```

This means updating or replacing the custom-node repository does not normally delete saved lists.

To back up all saved lists, copy the `lists` directory. The exact `ComfyUI/user` location can differ if ComfyUI was launched with a custom user directory.

Existing data created by the earlier combined Ordered Prompt Tools package remains compatible.

The current records are also stored in the ComfyUI workflow JSON, so a saved workflow retains the list that was visible when it was saved.

## Execution order and seeds

Enabled records are emitted from top to bottom. ComfyUI-compatible downstream nodes process the resulting list in that order.

Seed behavior is controlled by downstream sampling nodes, not by Sequential Prompt List. For repeatable comparisons, set KSampler's seed behavior to fixed. If a downstream custom node does not support ComfyUI list mapping, it may need a list-aware alternative.

## Updating

From the repository directory:

```bash
git pull
```

Restart ComfyUI and refresh the browser with `Ctrl+F5` after updating frontend files.

## Troubleshooting

### The nodes are missing

- Confirm the repository is directly inside `ComfyUI/custom_nodes`.
- Confirm `__init__.py` is not nested inside an extra ZIP folder.
- Restart the ComfyUI backend and check its startup log for import errors.

### The editor is blank or looks incorrect

- Refresh the browser with `Ctrl+F5` to clear cached JavaScript.
- Make sure only one copy of this custom node is installed.

### Every record is disabled

This is valid. The node produces one output item by joining `prefix_prompt` and `suffix_prompt`. If both fixed inputs are empty, it produces one empty prompt item.

### Only one result is produced after the STRING node

The String node outputs a ComfyUI list. Confirm that the downstream custom node supports normal ComfyUI list mapping. Standard CLIP Text Encode and the tested Ollama Generate workflow process the values in order.

### Load reports that the file was not found

Only files previously saved in `ComfyUI/user/ordered_prompt_tools/lists/` can be loaded by filename. Confirm the spelling and `.json` extension.

## License

MIT
