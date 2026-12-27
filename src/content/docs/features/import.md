---
title: 📥 Importing entries
seoTitle: "Import vocabulary from CSV and JSON | VocaKeep"
description: >-
  Add a spreadsheet or restore a VocaKeep export. Review individual entries and decide how to handle duplicates before saving.
---

## Choose a file

Go to **Profile → Import entries** or choose import during setup. Select a CSV spreadsheet or a JSON export from VocaKeep. If the file can’t be read, check that it contains data and uses a supported format.

For JSON, check the file version, export date and whether it includes progress. Skip straight to the preview. For CSV, check the separator, encoding and whether the first row contains headings.

## Map CSV columns

Here’s a minimal example for Italian phrases. Save the two lines below as a UTF-8 CSV file.

```text
term,translation
in ritardo,late
```

Choose **Comma** and enable **First row is a header**. Match the first column to **Term** and the second to **Translation**. Set Italian and English as the default languages and **Phrase** as the default entry type.

- You can also use a semicolon, tab or vertical bar as the separator.
- For mixed lists, map the term language, translation language and entry type from columns. Use the meaning field for idioms and numeric value for numerals.
- Optional fields include part of speech, favourite status, tags, contexts and context translations. Separate multiple tags with commas inside a quoted cell.
- For numbered examples and highlighted fragments, [export a CSV](../export/) with an example entry and follow its layout.

## Check the preview

Open **Need attention** first. Expand a row to check its details and warnings. Deselect entries you don’t want. Invalid rows are skipped. A warning can mean only part of an entry, such as a context or invalid learning history, will be left out.

Choose whether to enable regular reviews for new entries. With JSON, you can keep the file’s per-entry settings. Check the default shown for missing settings. Existing entries keep their local review switch.

## Handle duplicates

VocaKeep compares the term and both languages, ignoring differences in capitalisation. A matching JSON identifier can also link to an existing entry. Inside a file, the first valid match takes precedence. Deselecting it won’t promote a later duplicate.

**Skip existing** keeps local entries and progress unchanged. **Overwrite existing** updates entry fields and keeps existing tags. If the term and translation stay the same, new valid examples are added without repeating identical ones. Changing the term or translation can replace the examples.

> Choose **Import learning progress** only if you want to restore the JSON history. Combined with overwrite, it can replace local review dates and history. [Export a copy](../export/) before merging two dictionaries.

## Confirm the import

Tap **Import entries** and check the totals for additions, overwrites, skipped rows and restored progress. You can import another file or return to your profile. If the dictionary changed during the preview, check the file again before importing.
