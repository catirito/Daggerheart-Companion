const { chromium } = require(process.env.PLAYWRIGHT || "playwright"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    await Promise.all(
      [390, 1366, 320].map(async (width) => {
        const p = await b.newPage({
          viewport: { width, height: width > 500 ? 960 : 844 },
          hasTouch: width < 500,
          reducedMotion: width === 320 ? "reduce" : "no-preference",
        });
        p.setDefaultTimeout(8000);
        p.on("requestfailed", (req) => console.log(req.url(), req.failure()));
        const errors = [];
        p.on("pageerror", (e) => errors.push(e.message));
        const q = (s) => p.locator(s),
          click = (s) =>
            width < 500 ? q(s).first().tap() : q(s).first().click(),
          action = (a) => click('[data-action="' + a + '"]'),
          next = () => action("next");
        const snap = async (label) => {
          await p.waitForTimeout(300);
          assert(
            await p.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
            "overflow " + label,
          );
          if (process.env.SHOTS)
            await p.screenshot({
              path: process.env.SHOTS + "/" + width + "-" + label + ".png",
              fullPage: true,
            });
        };
        await p.goto(process.env.APP_URL || "http://127.0.0.1:48114/");
        await q("h1")
          .waitFor()
          .catch(async (e) => {
            console.log(errors, await q("body").innerText());
            throw e;
          });
        assert(
          await q("header button")
            .first()
            .evaluate(
              (e) =>
                e.scrollWidth <= e.clientWidth &&
                getComputedStyle(e).whiteSpace === "nowrap",
            ),
        );
        assert.equal(await q("h1").innerText(), "Choose your class");
        assert.equal(await q(".rail button").count(), 13);
        const abilities = q("section .abilities");
        const checkAbilities = async () => {
          assert.equal(
            await abilities.locator("h2").innerText(),
            "Class abilities",
          );
          assert.equal(
            await abilities.locator("summary, button, [role=button]").count(),
            0,
          );
          assert(await abilities.locator("article").last().isVisible());
        };
        await checkAbilities();
        await action("right");
        await checkAbilities();
        assert.deepEqual(await abilities.locator("h3").allTextContents(), [
          "Make a Scene",
          "Rally",
        ]);
        const checkSidebar = async (empty) => {
          if (width < 900) return;
          const rows = await q("aside .summary").evaluateAll((nodes) =>
            nodes.map((el) => [
              el.querySelector("h3").getBoundingClientRect().left,
              el.querySelector("small").getBoundingClientRect().right,
              el.offsetHeight,
            ]),
          );
          assert.equal(rows.length, 11);
          for (let index = 0; index < (empty ? 3 : 2); index++)
            assert.equal(
              new Set(rows.map((row) => Math.round(row[index]))).size,
              1,
            );
        };
        await checkSidebar(true);
        await snap("class");
        assert.equal(
          await q(".rail [aria-pressed=true]").getAttribute("title"),
          "Bard",
        );
        await action("left");
        await action("right");
        await action("sheet");
        assert.match(await q("dialog").innerText(), /Confirm a class/);
        await action("close");
        await next();
        const checkSub = async (name) => {
          assert.equal(await q(".rail button").count(), 2);
          assert.equal(await q(".rail [aria-pressed=true]").innerText(), name);
          assert(
            await q(".rail [aria-pressed=true]").evaluate(
              (el) =>
                getComputedStyle(el).color !==
                getComputedStyle(el).backgroundColor,
            ),
          );
          assert.equal(await q("section .caption h2").innerText(), name);
          assert.equal(await q("section details").count(), 0);
          assert(await q(".foundations h3").first().isVisible());
          assert.equal(await q(".hero img").getAttribute("alt"), name);
        };
        await checkSub("Troubadour");
        await action("right");
        await checkSub("Wordsmith");
        assert.deepEqual(await q(".foundations h3").allTextContents(), [
          "Rousing Speech",
          "Heart of a Poet",
        ]);
        assert.match(await q(".foundations").innerText(), /spend a Hope/i);
        await snap("wordsmith");
        await action("sheet");
        assert.doesNotMatch(await q("dialog").innerText(), /Wordsmith/);
        await action("close");
        await action("left");
        await checkSub("Troubadour");
        assert.equal(await q(".foundations li").count(), 3);
        await click(".rail [data-value=Wordsmith]");
        await checkSub("Wordsmith");
        await q(".rail [aria-pressed=true]").press("ArrowRight");
        await checkSub("Troubadour");
        await q(".rail [aria-pressed=true]").press("ArrowLeft");
        await checkSub("Wordsmith");
        await q(".rail button").first().press("Space");
        await checkSub("Troubadour");
        await snap("sub");
        await next();
        const checkCrops = async (count) => {
          const crops = await q(".rail img").evaluateAll(async (images) =>
            Promise.all(
              images.map(async (img) => {
                await img.decode();
                const box = img.parentElement.getBoundingClientRect(),
                  frame = img.getBoundingClientRect();
                return (
                  frame.top <= box.top + 2 &&
                  frame.left <= box.left &&
                  frame.right >= box.right &&
                  (box.bottom - frame.top) / frame.width < 0.56
                );
              }),
            ),
          );
          assert.equal(crops.length, count);
          assert(
            crops.every(Boolean),
            "Only the upper illustration should be visible",
          );
        };
        await checkCrops(24);
        const active = () =>
          q(".rail [aria-pressed=true]").getAttribute("title");
        assert.equal(await active(), "Aetheris");
        await action("left");
        assert.equal(await active(), "Mixed Ancestry");
        await snap("mixed");
        await action("left");
        assert.equal(await active(), "Tidekin");
        await snap("ancestry-end");
        await action("right");
        assert.equal(await active(), "Mixed Ancestry");
        await action("right");
        assert.equal(await active(), "Aetheris");
        await click('[data-value="Elf"]');
        assert.equal(await q("section details").count(), 0);
        assert.deepEqual(await q("section .rule-copy h3").allTextContents(), [
          "Quick Reactions",
          "Celestial Trance",
        ]);
        await snap("ancestry");
        await next();
        assert.equal(await q("h1").innerText(), "Transformations");
        assert.equal(await q("progress").getAttribute("max"), "12");
        assert.equal(await q("progress").getAttribute("value"), "4");
        await snap("transformations");
        await next();
        await action("back");
        assert.equal(await q("h1").innerText(), "Transformations");
        await next();
        await checkCrops(15);
        await click('[data-value="Loreborne"]');
        await click("section summary");
        assert.equal(await q("section .rule-copy h3").innerText(), "Well-Read");
        await snap("community");
        await next();
        const suggested = await q(".trait-base").innerText();
        assert.match(suggested, /Presence\s*\+2/);
        assert.doesNotMatch(await q(".traits").innerText(), /Rapier|Dagger/);
        await snap("traits");
        const trait = (i) => '[data-action=trait][data-value="' + i + '"]';
        const take = (i) => '[data-action=take][data-value="' + i + '"]';
        const values = async (expected) =>
          assert.deepEqual(
            await q(".chip .modifier").allTextContents(),
            expected,
          );
        const bardTraits = ["0", "-1", "+1", "0", "+2", "+1"];
        await values(bardTraits);
        await click(trait(0) + " .modifier");
        assert.equal(await q(".trade [data-action=take]").count(), 4);
        assert.match(await q(take(4)).innerText(), /Presence gets 0/);
        assert(await q("[data-action=next]").isDisabled());
        assert.doesNotMatch(await q(".trade").innerText(), /Rapier|Dagger/);
        await snap("traits-open");
        await click(take(4));
        const agile = ["+2", "-1", "+1", "0", "0", "+1"];
        await values(agile);
        assert.equal(await q(".trait-base").innerText(), suggested);
        assert.match(
          await q(".trait-changes").innerText(),
          /Agility \+2 · Presence 0/,
        );
        await snap("traits-changed");
        await action("undoTrait");
        await values(bardTraits);
        await q(trait(0)).press("Enter");
        await p.keyboard.press("Escape");
        assert(
          await q(trait(0)).evaluate((el) => el === document.activeElement),
        );
        await click(trait(5));
        await action("cancelTrait");
        await values(bardTraits);
        await click(trait(0));
        await click(take(2));
        await values(["+1", "-1", "0", "0", "+2", "+1"]);
        await action("undoTrait");
        await q(trait(0)).press("Enter");
        await q(take(5)).press("Space");
        await values(["+1", "-1", "+1", "0", "+2", "0"]);
        await p.reload();
        await click(".entry");
        await values(["+1", "-1", "+1", "0", "+2", "0"]);
        await action("restore");
        await values(bardTraits);
        await action("undoTrait");
        await values(["+1", "-1", "+1", "0", "+2", "0"]);
        await action("restore");
        await values(bardTraits);
        assert.equal(await q(".trait-changes").count(), 0);
        await snap("traits-restored");
        await next();
        const only = q("[data-filter=only]");
        assert(await only.isChecked());
        const panel = q(".equipment-preview");
        const toggle = panel.locator("summary");
        const checkPreview = async (open) => {
          assert.equal(await panel.evaluate((el) => el.open), open);
          assert(
            await panel.evaluate(
              (el) =>
                el.nextElementSibling.classList.contains("actions") &&
                el.scrollWidth <= el.clientWidth &&
                [...el.querySelectorAll("table")].every(
                  (t) => t.scrollWidth <= t.clientWidth,
                ),
            ),
          );
        };
        const previewShot = async (label) => {
          if (process.env.SHOTS)
            await panel.screenshot({
              path:
                process.env.SHOTS + "/" + width + "-preview-" + label + ".png",
            });
        };
        await checkPreview(false);
        assert.match(
          await toggle.innerText(),
          /Rapier · Small Dagger · Gambeson/,
        );
        await previewShot("closed");
        await toggle.press("Enter");
        await checkPreview(true);
        assert.match(await panel.innerText(), /1d8\+2 Physical/);
        await previewShot("open");
        for (const [group, term, values] of [
          [0, "rapier", ["Presence", "Melee", "1", "Physical"]],
          [2, "gambeson", ["3", "5", "11", "None"]],
        ]) {
          await click('[data-action=group][data-value="' + group + '"]');
          await q("input[type=search]").fill(term);
          await checkPreview(true);
          for (const [index, label] of values.entries())
            await q('select[data-filter="' + index + '"]').selectOption({
              label,
            });
          assert.equal(await q(".gear .tile").count(), 1);
          await q("input[type=search]").fill("no match");
          assert.equal(await q(".gear .tile").count(), 0);
          await action("clear");
          assert(await q(".gear input").first().isChecked());
        }
        await action("group");
        await q("input[type=search]").fill("shortbow");
        assert.equal(await q(".gear .tile:visible").count(), 1);
        await click(".gear .tile:visible");
        await checkPreview(true);
        assert.match(await toggle.innerText(), /Shortbow · Gambeson/);
        assert.doesNotMatch(await panel.innerText(), /Small Dagger|Paired/);
        await previewShot("shortbow");
        await toggle.press("Space");
        await checkPreview(false);
        await action("clear");
        await action("group");
        await click('[data-action=group][data-value="1"]');
        assert(await only.isChecked());
        assert.equal(await q(".gear .tile").count(), 0);
        await click("[data-filter=only]");
        assert(!(await only.isChecked()));
        assert.equal(await q(".gear input:disabled").count(), 13);
        assert.match(
          await q(".gear .warn").first().innerText(),
          /No free hand/,
        );
        await q("input[type=search]").fill("dagger");
        assert(await q(".gear input").first().isDisabled());
        await action("clear");
        assert(await only.isChecked());
        assert.equal(await q("input[type=search]").inputValue(), "");
        assert.equal(await q(".gear .tile").count(), 0);
        assert.match(await toggle.innerText(), /Shortbow · Gambeson/);
        await action("restore");
        await click(".gear summary");
        await checkPreview(false);
        await snap("gear");
        await toggle.click();
        await click("input[name=potion]");
        await click("input[name=item]");
        await q("[data-key=carry]").fill("Journal");
        await checkPreview(true);
        await snap("inventory-preview");
        await next();
        assert.equal(await q("h1").innerText(), "Tell your story");
        await action("back");
        await toggle.click();
        await q("input[type=search]").fill("shortbow");
        await click(".gear .tile:visible");
        await checkPreview(true);
        assert.match(
          await panel.innerText(),
          /Rapier[\s\S]*Shortbow[\s\S]*Quick[\s\S]*Small Dagger[\s\S]*Paired/,
        );
        assert.equal(
          await panel
            .locator(".equipment-effect small")
            .filter({ hasText: "Removed on confirmation" })
            .count(),
          2,
        );
        await click('[data-action=group][data-value="2"]');
        await q("input[type=search]").fill("Chainmail");
        await click(".gear .tile:visible");
        await checkPreview(true);
        assert.deepEqual(
          await panel.locator(".preview-stats b").allTextContents(),
          ["9", "4", "8 / 16"],
        );
        await previewShot("edit");
        await action("restore");
        await checkPreview(true);
        assert.equal(await panel.locator(".change").count(), 0);
        await next();
        await snap("background");
        await next();
        await snap("experiences");
        await q('[data-key="exp0"]').fill("Sailor");
        await next();
        assert.match(await q("#notice").innerText(), /two/);
        await click('[data-value="1Navigator"]');
        await next();
        await snap("cards");
        await action("zoom");
        assert.equal(await q("dialog .rule-copy h3").count(), 3);
        await q("dialog .rule-copy").evaluate((el) =>
          el.scrollIntoView({ block: "end" }),
        );
        if (process.env.SHOTS)
          await q("dialog").screenshot({
            path: process.env.SHOTS + "/" + width + "-domain-rules.png",
          });
        await action("close");
        await click(".gallery label");
        await click(".gallery label:nth-of-type(1)");
        await click(".gallery label");
        await q(".gallery label").nth(1).click();
        await click("[data-value=Grace]");
        assert.equal(await q(".gallery input:checked").count(), 0);
        await q(".gallery label").nth(2).click();
        assert.match(await q("#notice").innerText(), /two|third/i);
        await next();
        await snap("connections");
        await action("link");
        await q("[data-key=other0]").fill("Sage");
        await q("[data-key=relation0]").fill("Teacher");
        await next();
        assert(await q("[data-action=next]").isDisabled());
        await q("[data-key=name]").fill("Aria <sky>");
        await click('[data-action=edit][data-value="6"]');
        await q("[data-key=background]").fill("Seafarer");
        await next();
        assert.equal(await q("[data-key=name]").inputValue(), "Aria <sky>");
        await next();
        await click('[data-action=edit][data-value="4"]');
        await click(trait(0));
        await click(take(4));
        await values(agile);
        await next();
        assert.match(await q("section").innerText(), /Spellcast · Presence 0/);
        await next();
        await snap("finished");
        for (const title of [
          "Foundation",
          "Ancestry features",
          "Community ability",
        ])
          await q("section summary").filter({ hasText: title }).first().click();
        await snap("sheet-rules");
        assert.equal(await q("h1").innerText(), "Aria <sky>");
        await action("home");
        await action("new");
        await click("[data-value=Witch]");
        await snap("witch-class");
        await next();
        await p.reload();
        await click(".entry");
        assert.equal(await q("h1").innerText(), "Choose your subclass");
        await checkSub("Hedge");
        await snap("hedge");
        await next();
        await click("[data-value=Gnome]");
        await next();
        await click('input[value="Ghost"]');
        await next();
        assert.match(await q("#notice").innerText(), /GM/);
        await click("[data-key=agreed]");
        await next();
        assert.match(await q("#notice").innerText(), /Unfinished business/);
        await q("[data-key=purpose]").fill("Recover the bell");
        await p.reload();
        await click(".entry");
        assert.equal(
          await q("[data-key=purpose]").inputValue(),
          "Recover the bell",
        );
        assert(await q("[data-key=agreed]").isChecked());
        await snap("ghost");
        await next();
        await click("[data-value=Warborne]");
        await next();
        await next();
        await click("input[name=potion]");
        await click("input[name=item]");
        await q("[data-key=carry]").fill("Stones");
        await next();
        await next();
        await q("[data-key=exp0]").fill("Guide");
        await q("[data-key=exp1]").fill("Herbalist");
        await next();
        await click("[data-value=Dread]");
        await click(".gallery label");
        await q(".gallery label").nth(1).click();
        await next();
        await next();
        await q("[data-key=name]").fill("Moss");
        await next();
        assert.equal(await q("h1").innerText(), "Moss");
        await snap("witch");
        assert.match(
          await q("section").first().innerText(),
          /Recover the bell/,
        );
        await click('[aria-label="Edit Transformations"]');
        await action("clearTransformation");
        await next();
        assert.match(await q("section").first().innerText(), /Gnome/);
        assert.doesNotMatch(
          await q("section").first().innerText(),
          /Recover the bell|Ghost/,
        );
        await next();
        await action("rename");
        await q("[data-key=name]").fill("Moon");
        await next();
        await action("home");
        await q(".entry").nth(1).click();
        await action("edit");
        await checkSidebar(false);
        assert.equal(await q("aside details.abilities summary").count(), 1);
        await snap("class-filled");
        await click("[data-value=Guardian]");
        await next();
        await action("home");
        assert.match(await q(".entry").first().innerText(), /Draft/);
        await p.reload();
        await click(".entry");
        await click(".rail button");
        await next();
        await next();
        await next();
        await next();
        await next();
        await action("restore");
        await click("input[name=item]");
        await next();
        await next();
        await next();
        await click(".gallery label");
        await q(".gallery label").nth(1).click();
        await next();
        await next();
        await next();
        assert.equal(await q("h1").innerText(), "Aria <sky>");
        await action("home");
        assert.match(await q(".entry").nth(1).innerText(), /Ready · Moon/);
        await action("new");
        await click("[data-value=Wizard]");
        await q("[data-key=number]").selectOption({ index: 3 });
        await next();
        await click(".rail button");
        await next();
        await click('[data-value="Mixed Ancestry"]');
        await q("[data-key=first]").selectOption({ label: "Giant" });
        await q("[data-key=second]").selectOption({ label: "Simiah" });
        await q("[data-key=lineage]").fill("Oak");
        assert.equal(await q("section details").count(), 0);
        assert.deepEqual(await q("section .rule-copy h3").allTextContents(), [
          "Endurance",
          "Nimble",
        ]);
        await snap("mixed-filled");
        await next();
        await next();
        await click("[data-value=Loreborne]");
        await next();
        await next();
        await click("input[name=potion]");
        await click("input[name=item]");
        await q("[data-key=carry]").fill("Tome");
        await next();
        await next();
        await q("[data-key=exp0]").fill("Guide");
        await q("[data-key=exp1]").fill("Tutor");
        await next();
        await click(".gallery label");
        await q(".gallery label").nth(1).click();
        assert(await q("[data-action=next]").isDisabled());
        await q("[data-key=extra]").selectOption({ index: 1 });
        await p.reload();
        await click(".entry");
        assert.equal(await q(".gallery input:checked").count(), 2);
        await snap("prepared");
        await next();
        await next();
        await q("[data-key=name]").fill("Lore");
        await next();
        assert.equal(await q("section [data-action=zoom]").count(), 3);
        await click('[data-action=edit][data-value="1"]');
        await q(".rail button").nth(1).click();
        await checkSub("School of War");
        await action("sheet");
        assert.match(await q("dialog").innerText(), /School of Knowledge/);
        await action("close");
        await next();
        assert.equal(await q("section [data-action=zoom]").count(), 2);
        await next();
        assert.equal(await q("h1").innerText(), "Lore");
        await action("home");
        await action("new");
        await click("[data-value=Ranger]");
        await next();
        await click(".rail button");
        for (const k of ["animal", "pet", "petA", "petB", "attack"])
          await q("[data-key=" + k + "]").fill(k);
        await next();
        assert.match(await q("#notice").innerText(), /damage type/);
        await q("[data-key=petDamage]").selectOption({ label: "Magic" });
        await next();
        await action("sheet");
        assert.match(await q("dialog").innerText(), /damage type · Magic/);
        await action("close");
        await action("home");
        await action("new");
        await click("[data-value=Seraph]");
        await next();
        await click(".rail button");
        await next();
        await click("[data-value=Elf]");
        await next();
        await next();
        await click("[data-value=Loreborne]");
        await next();
        await next();
        await click('[data-action=group][data-value="1"]');
        await click('input[value="Small Dagger"]');
        await toggle.click();
        assert.match(await panel.innerText(), /1d8\+1 Magic beyond Melee/);
        await click("input[name=potion]");
        await click("input[name=item]");
        await next();
        await action("sheet");
        assert.match(
          await q("dialog").innerText(),
          /1d8\+3 Magic within Melee/,
        );
        await action("close");
        // Old saves had Community at ID 3 and a combined ancestry / transformation draft.
        await p.evaluate(() => {
          for (const step of [2, 3, 4]) {
            const id = crypto.randomUUID();
            const sheet = { job: "Bard", sub: "Wordsmith" };
            const draft = { ...sheet, first: "Elf", second: "Elf" };
            if (step === 2)
              Object.assign(draft, { transform: "Ghost", purpose: "Explore" });
            else if (step === 4) draft.traits = [0, -1, 1, 0, 2, 1, 1];
            else Object.assign(draft, { community: "Warborne" });
            localStorage.setItem(
              "dh.v1." + id,
              JSON.stringify({
                id,
                version: 1,
                step,
                sheet,
                draft,
                updated: Date.now(),
                finished: false,
              }),
            );
          }
        });
        await p.reload();
        await q(".entry").filter({ hasText: "Bard · Community" }).click();
        assert.equal(await q("h1").innerText(), "Choose your community");
        assert.equal(await q("progress").getAttribute("value"), "5");
        assert.equal(
          await q(".rail [aria-pressed=true]").getAttribute("title"),
          "Warborne",
        );
        await action("home");
        await q(".entry").filter({ hasText: "Bard · Ancestry" }).click();
        await next();
        assert.equal(await q("[data-key=purpose]").inputValue(), "Explore");
        await action("sheet");
        assert.doesNotMatch(await q("dialog").innerText(), /Ghost/);
        await action("close");
        await action("home");
        await q(".entry").filter({ hasText: "Bard · Traits" }).click();
        assert(await q("[data-action=next]").isDisabled());
        await action("restore");
        await values(bardTraits);
        assert(await q("[data-action=undoTrait]").isDisabled());
        assert.deepEqual(errors, []);
        console.log(width, "passed");
        await p.close();
      }),
    );
  } finally {
    await b.close();
  }
})();
