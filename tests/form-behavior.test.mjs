import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { test } from "node:test";
import ts from "typescript";

const source = readFileSync(
  "src/components/SubmissionForm.astro",
  "utf8",
).match(/<script>([\s\S]*?)<\/script>/)[1];
const script = ts.transpile(source, { target: ts.ScriptTarget.ES2022 });

function fixture(fetch, kind = "contact", search = "") {
  const fields = [{ disabled: false }, { disabled: false }];
  const button = { disabled: true, hidden: false };
  const label = { textContent: "Send" };
  const status = { hidden: true, dataset: {}, focus() {} };
  const confirmation = { hidden: true };
  const events = [];
  let handler;
  const form = {
    action: "https://vocakeep.com/api/forms.php",
    values: {
      kind,
      language: "pl",
      email: "person@example.org",
      message: "Test",
    },
    reportValidity: () => true,
    querySelector: () => button,
    querySelectorAll: () => fields,
    setAttribute() {},
    removeAttribute() {},
    addEventListener(_name, listener) {
      handler = listener;
    },
  };
  let element;
  runInNewContext(script, {
    HTMLElement: class {
      dataset = {
        kind,
        success: "success",
        error: "error",
        rateLimit: "limited",
        uncertain: "uncertain",
        pending: "sending",
      };
      querySelector(selector) {
        return {
          form,
          "[data-button-label]": label,
          "[data-status]": status,
          "[data-confirmation]": confirmation,
        }[selector];
      }
    },
    customElements: {
      get() {},
      define(_name, Constructor) {
        element = new Constructor();
      },
    },
    crypto,
    document: {
      dispatchEvent(event) {
        events.push(event);
      },
    },
    CustomEvent: class {
      constructor(type, options) {
        this.type = type;
        this.detail = options.detail;
      }
    },
    AbortController,
    setTimeout,
    clearTimeout,
    URL,
    location: { href: `https://vocakeep.com/ios-waitlist/${search}` },
    FormData: class {
      entries() {
        return Object.entries(form.values);
      }
    },
    fetch,
  });
  element.connectedCallback();
  return {
    element,
    form,
    fields,
    button,
    status,
    confirmation,
    events,
    submit: () => handler({ preventDefault() {} }),
  };
}
const response = (status, body) => ({
  status,
  ok: status < 400,
  json: async () => body,
});

test("pending submission freezes inputs and double clicks send only once", async () => {
  let resolve;
  const calls = [];
  const ui = fixture((_url, options) => {
    calls.push(JSON.parse(options.body));
    return new Promise((done) => {
      resolve = done;
    });
  });
  const pending = ui.submit();
  assert.ok(ui.fields.every((field) => field.disabled));
  assert.equal(ui.button.disabled, true);
  await ui.submit();
  assert.equal(calls.length, 1);
  assert.equal(ui.events.length, 0);
  assert.equal(calls[0].language, "pl");
  resolve(response(202, { ok: true }));
  await pending;
  assert.equal(ui.status.textContent, "success");
  assert.equal(ui.button.hidden, true);
  await ui.submit();
  assert.equal(calls.length, 1);
  assert.equal(ui.events.length, 1);
  assert.equal(ui.events[0].type, "vocakeep:form-success");
  assert.equal(JSON.stringify(ui.events[0].detail), '{"kind":"contact"}');
});

test("network retry preserves fields and request ID; changed content gets a new ID", async () => {
  const ids = [];
  const ui = fixture(async (_url, options) => {
    ids.push(JSON.parse(options.body).requestId);
    throw new TypeError("Network failure");
  });
  await ui.submit();
  assert.equal(ui.form.values.message, "Test");
  assert.ok(ui.fields.every((field) => !field.disabled));
  assert.equal(ui.button.disabled, false);
  await ui.submit();
  assert.equal(ids[0], ids[1]);
  ui.form.values.message = "Corrected message";
  await ui.submit();
  assert.notEqual(ids[1], ids[2]);
  assert.equal(ui.events.length, 0);
});

test("HTML throttling and uncertain provider outcomes display useful errors", async () => {
  const limited = fixture(async () => ({
    status: 429,
    json() {
      throw new Error("HTML");
    },
  }));
  await limited.submit();
  assert.equal(limited.status.textContent, "limited");
  const unknown = fixture(async () =>
    response(503, { ok: false, code: "uncertain" }),
  );
  await unknown.submit();
  assert.equal(unknown.status.textContent, "uncertain");
  assert.ok(unknown.fields.every((field) => !field.disabled));
  assert.equal(limited.events.length, 0);
  assert.equal(unknown.events.length, 0);
});

test("confirmation return displays confirmation without submitting another request", () => {
  const ui = fixture(
    () => {
      throw new Error("Must not send");
    },
    "waitlist",
    "?confirmed=1",
  );
  assert.equal(ui.form.hidden, true);
  assert.equal(ui.confirmation.hidden, false);
  assert.equal(ui.events.length, 0);
});
