---
title: How to read a punch card (and why every card here has real holes)
desc: Punch cards look like noise until you know the trick. Learn the code in five minutes, then read any card on Command Deck without its printing.
tool: davinci
tag: READ ME
date: 2027-01-01
answer: Each column of a punch card is one character. Count the rows from the top: 12, 11, then 0 to 9. A digit has one hole in its own row. A capital letter has two: one in row 12, 11 or 0, and one in rows 1 to 9.
order: 1
---
The cards on this site are not decorated with random dots. Each one spells its own command in the code that IBM card machines read. Once you know the pattern you can read them by eye.

## One column, one character

A standard card had 80 columns and 12 rows. The top two rows have odd names, 12 and 11. Below them come rows 0 to 9, and those are usually printed on the card.

Digits are easy. The digit 7 is a single hole in row 7.

## Capital letters

The alphabet is split into three groups, and each group shares a top hole:

| Letters | Top hole | Second hole |
| A to I | 12 | 1 to 9 |
| J to R | 11 | 1 to 9 |
| S to Z | 0 | 2 to 9 |

So C, the third letter of the first group, is 12 and 3. K, the second of the next group, is 11 and 2. Notice that S starts at 2, not 1. That gap has caught people out for about a century.

## Small letters

Early machines had no small letters. When they were added later, each one got two top holes instead of one:

- a to i use 12 and 0
- j to r use 12 and 11
- s to z use 11 and 0

The bottom hole stays the same as for the capital. Since commands are mostly lower case, this is the group you will use most here.

## Read one yourself

Take a three-column card with these holes:

1. 12, 0 and 7
2. 12, 0 and 9
3. 11, 0 and 3

Column one is in the a to i group and has a 7, so it is g. Column two is i. Column three is in the s to z group, which starts at 2, so 3 is t. The card says git.

## Symbols

Symbols use a hole in row 8 together with another one. A full stop is 12, 3 and 8. The hyphen is the exception you will see most: one hole in row 11.

## Practise

The [drill](/drill) has a mode called Read the holes. It shows you a card with no printing, and the full chart is one tap away. Short commands such as `ls -la` are a good place to start.

If you open your browser console on any page, `deck.punch("your name")` draws your own card.
