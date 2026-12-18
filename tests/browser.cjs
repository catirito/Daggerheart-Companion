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
        await action("right");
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
        await q(".pair label").nth(1).click();
        await click(".pair summary");
        await q(".pair summary").nth(1).click();
        assert.equal(await q(".pair details[open]").count(), 2);
        assert.equal(await q(".pair input:checked").inputValue(), "Wordsmith");
        await q(".pair summary").nth(1).click();
        await q(".pair input").first().press("Space");
        await snap("sub");
        await next();
        await click('[data-value="Elf"]');
        await next();
        await click('[data-value="Loreborne"]');
        await next();
        await snap("traits");
        await click('[data-swap="0"]');
        await click('[data-swap="1"]');
        await action("restore");
        await next();
        for (const [group, term, values] of [
          [0, "rapier", ["Presence", "Melee", "1", "Physical"]],
          [2, "gambeson", ["3", "5", "11", "None"]],
        ]) {
          await click('[data-action=group][data-value="' + group + '"]');
          await q("input[type=search]").fill(term);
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
        await action("clear");
        await action("group");
        await click('[data-action=group][data-value="1"]');
        assert.equal(await q(".gear input:disabled").count(), 13);
        await click("[data-filter=only]");
        assert.equal(await q(".gear .tile").count(), 0);
        await action("clear");
        await action("restore");
        await snap("gear");
        await click("input[name=potion]");
        await click("input[name=item]");
        await q("[data-key=carry]").fill("Journal");
        await next();
        assert.equal(await q("h1").innerText(), "Tell your story");
        await next();
        await q('[data-key="exp0"]').fill("Sailor");
        await next();
        assert.match(await q("#notice").innerText(), /two/);
        await click('[data-value="1Navigator"]');
        await next();
        await snap("cards");
        await action("zoom");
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
        await snap("finished");
        assert.equal(await q("h1").innerText(), "Aria <sky>");
        await action("home");
        await action("new");
        await click("[data-value=Witch]");
        await next();
        await p.reload();
        await click(".entry");
        assert.equal(await q("h1").innerText(), "Choose your subclass");
        await click(".pair label");
        await next();
        await click("[data-value=Gnome]");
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
        await action("rename");
        await q("[data-key=name]").fill("Moon");
        await next();
        await action("home");
        await q(".entry").nth(1).click();
        await action("edit");
        await click("[data-value=Guardian]");
        await next();
        await action("home");
        assert.match(await q(".entry").first().innerText(), /Draft/);
        await p.reload();
        await click(".entry");
        await click(".pair label");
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
        await click(".pair label");
        await next();
        await click('[data-value="Mixed Ancestry"]');
        await q("[data-key=first]").selectOption({ label: "Giant" });
        await q("[data-key=second]").selectOption({ label: "Simiah" });
        await q("[data-key=lineage]").fill("Oak");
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
        await q(".pair label").nth(1).click();
        await next();
        assert.equal(await q("section [data-action=zoom]").count(), 2);
        await next();
        assert.equal(await q("h1").innerText(), "Lore");
        await action("home");
        await action("new");
        await click("[data-value=Ranger]");
        await next();
        await click(".pair label");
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
        await click(".pair label");
        await next();
        await click("[data-value=Elf]");
        await next();
        await click("[data-value=Loreborne]");
        await next();
        await next();
        await click('[data-action=group][data-value="1"]');
        await click('input[value="Small Dagger"]');
        assert.match(await q("table").innerText(), /1d8\+1 Magic beyond Melee/);
        await click("input[name=potion]");
        await click("input[name=item]");
        await next();
        await action("sheet");
        assert.match(
          await q("dialog").innerText(),
          /1d8\+3 Magic within Melee/,
        );
        await action("close");
        assert.deepEqual(errors, []);
        console.log(width, "passed");
        await p.close();
      }),
    );
  } finally {
    await b.close();
  }
})();
