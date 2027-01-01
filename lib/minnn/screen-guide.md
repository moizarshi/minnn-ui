# Screen guide

Read this before you build a screen, a page or a dashboard with minnn UI. It is how the screens in the library are made.
What the person you work for asks for always comes first.

## 1. Decide before you draw

- Name the one job of the screen, and the one thing people look at most. That thing gets the most room.
- Pick a structure that fits the job: a list with a panel beside it, a board, a plan over time, a table, a conversation, one calm column. Do not start from a row of number cards over a chart.
- Two screens in one product should not share a layout. Do not copy a sample screen as it is. Take its care, not its content.
- Write real sample content for this product: names, sentences, dates and amounts that agree with each other. No filler text, and no numbers that do not add up.

## 2. Use what is there

- Search the library before you build a part by hand.
- Take every colour, size, space and radius from foundation.css (`--mn-*`). Do not change those values, and do not add new colours.

## 3. Compact, with room to breathe

- Keep rows tight and give the room to the edges, the sections and the panel instead.
- All spacing sits on a 4px grid.
- Two text sizes on a screen, three at most. Show what matters with weight and grey, not with size.
- Few borders. Space and a small step in grey separate most things.
- Line things up: numbers on the right under their title, totals over the column they add up, text on one left edge. Text never touches the edge of its button or row, and not on hover either.

## 4. Colour in exact spots

- Start in grey. Green is for the main button, for on and for done.
- The five small icon colours (`data-mn-kind="1"` to `"5"`) belong in one or two places, such as the open item or a status menu. Never on every row, and never in the side navigation.
- No status dots. Use a small line icon and a word.

## 5. Detail that helps

- Put the useful fact beside the thing: a count in a tab, a total on a group, "6 of 11" in a panel, dates on a bar.
- Every detail answers a question people have. If it does not, leave it out.
- On a narrow screen show fewer details, not smaller ones.

## 6. Everything works

- What looks like a link is a link. Names, people, dates and counts lead to what they name.
- Every button does something. Filters can be cleared, titles sort, search finds, and previous and next stop at the ends.
- Ask once more in a dialog before something important goes away: a person, a task, a file, or all settings at once. Say what goes and what stays, name the button after what it does, and start on Cancel. Small things that are easy to bring back only need Undo.
- Give the main actions keys, and let the arrow keys move through lists.

## 7. Every state

- Hover and chosen are grey. Check that bars, lines and quiet text on the row still show on top of it.
- Every place that can be empty has an empty state: what is missing, why, and one button that helps. Use empty-state with the pictures in empty-art, and a different picture for each place on the screen.
- Switching a tab, a filter or a period never moves the rest of the page.
- The focus ring shows for the keyboard, and does not stay after a mouse click.

## 8. Settings pages

Give every product a settings page of its own. Do not repeat a title over a grid of cards, and do not copy the settings of a sample screen as they are. Start from what people change most, then pick one structure: a dialog over the app with its own list, connected accounts with a second row each, a short list beside open rows, one page about one thing with tabs, or a single calm column that ends in Cancel and Save.

## 9. Before you say it is done

- Look at it in dark and in light, at 1440, 1024, 375 and 320 wide. Nothing is cut off, and nothing scrolls sideways.
- Press every button and every link once.
- Open every empty state.
- Hover the rows, the bars and the buttons, and look closely.
