---
title: 🧠 Spaced repetition
seoTitle: "FSRS spaced repetition for vocabulary | VocaKeep"
description: >-
  VocaKeep schedules each regular review from your answers. You can adjust the workload without rebuilding your dictionary.
---

## How FSRS works

FSRS stands for Free Spaced Repetition Scheduler. VocaKeep uses FSRS-6 to estimate when to show each entry again. It considers your grade, the time since your previous review, the difficulty of the entry and how long the memory is likely to last.

When you start a regular session, due learning steps come first. Among reviews, entries at greater risk of being forgotten get priority. Open an entry in **Dictionary** to see its next review.

## What changes a date?

For a flashcard, choose the grade that best describes your recall. **Don’t know** means you missed it. Choose **Hard** if you remembered with effort, **Good** for ordinary recall or **Easy** when the answer came immediately. Some rounds offer just two choices.

A correct typed or multiple-choice answer counts as Good. An incorrect one counts as a miss. The time you took doesn’t decide the grade. [Revealing and correcting answers](../answers/) works differently.

## Set daily limits

Open **Profile → Settings → Regular FSRS reviews**. Tap a value, adjust it and save.

| Setting             | Default | What it controls                                               |
| ------------------- | ------- | -------------------------------------------------------------- |
| New entries per day | 20      | How many new entries the daily plan introduces                 |
| Reviews per day     | 200     | How many distinct previously introduced entries you can review |
| Desired retention   | 90%     | The target chance of recall at the next scheduled review       |

Limits range from 0 to 9,999 and are shared across languages. Zero turns off that part of regular learning. Further attempts on one entry don’t use another review slot. An entry introduced today uses a new-entry slot, even if it comes back later today.

Reviews beyond the limit stay due. Use **Extra new entries** to study additional new material once you reach the new-entry limit.

## Adjust retention

Choose a value from 70% to 99%. A higher target usually means shorter intervals and more reviews. **90%** is a scheduling target, not a test result.

Changes affect subsequent sessions. The app preserves the saved plan for today and uses the new retention target when scheduling future answers. Existing dates aren’t recalculated immediately.

## Pause reviews for an entry

Edit the entry and turn off **Include in regular reviews**. This also excludes it from **Extra new entries** and **Review ahead**. Your history stays saved. Turn reviews back on to resume from the previous due date.

You can still use [focused learning](../focused-learning/) and [individual practice](../practice/). Previously learned entries can also appear in free practice.
